import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import AdmZip from "adm-zip";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" })); // support larger payloads for PDF uploads

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please set your Gemini API key in AI Studio Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient wrapper with model fallbacks to handle 503 (High Demand) gracefully
async function generateContentWithFallback(params: any) {
  const ai = getGeminiClient();
  const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      console.log(`[Gemini API] Requesting model: ${model}`);
      const response = await ai.models.generateContent({
        ...params,
        model,
      });
      return response;
    } catch (error: any) {
      lastError = error;
      const errorMsg = error?.message || "";
      const errorStr = JSON.stringify(error) || "";
      const isUnavailable =
        errorMsg.includes("503") ||
        errorMsg.includes("UNAVAILABLE") ||
        errorMsg.includes("high demand") ||
        errorStr.includes("503") ||
        errorStr.includes("UNAVAILABLE");

      if (isUnavailable && model !== modelsToTry[modelsToTry.length - 1]) {
        console.warn(`[Gemini API] Model ${model} is experiencing high demand / unavailable. Falling back...`);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

// Helper to extract text from a DOCX file
function extractTextFromDocx(buffer: Buffer): string {
  try {
    const zip = new AdmZip(buffer);
    const documentXml = zip.readAsText("word/document.xml");
    const matches = documentXml.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
    if (!matches) return "";
    return matches.map(val => val.replace(/<[^>]+>/g, "")).join(" ");
  } catch (e) {
    console.error("Error unzipping DOCX:", e);
    return "";
  }
}

// Helper to extract text from an ODT file
function extractTextFromOdt(buffer: Buffer): string {
  try {
    const zip = new AdmZip(buffer);
    const contentXml = zip.readAsText("content.xml");
    const matches = contentXml.match(/<text:p[^>]*>(.*?)<\/text:p>/g);
    if (!matches) return "";
    return matches.map(val => val.replace(/<[^>]+>/g, "")).join(" ");
  } catch (e) {
    console.error("Error unzipping ODT:", e);
    return "";
  }
}

// Helper to strip RTF formatting
function extractTextFromRtf(rtf: string): string {
  let text = rtf.replace(/\\rtf1[\s\S]*?/g, "");
  text = text.replace(/\\{\*\\[\s\S]*?\\}/g, "");
  text = text.replace(/\\([a-z]{1,32})(-?\d{1,10})?[ ]?/g, "");
  text = text.replace(/\\'[0-9a-f]{2}/g, "");
  text = text.replace(/[{}]/g, "");
  return text.trim();
}

// Helper to extract printable strings from legacy binary .doc
function extractTextFromDoc(buffer: Buffer): string {
  let result = "";
  for (let i = 0; i < buffer.length; i++) {
    const char = buffer[i];
    if ((char >= 32 && char <= 126) || char === 9 || char === 10 || char === 13) {
      result += String.fromCharCode(char);
    } else if (result.length > 0 && result[result.length - 1] !== " ") {
      result += " ";
    }
  }
  return result.replace(/\s+/g, " ").trim();
}

function getMimeTypeFromExt(ext: string): string {
  switch (ext) {
    case ".pdf": return "application/pdf";
    case ".jpg":
    case ".jpeg": return "image/jpeg";
    case ".png": return "image/png";
    case ".docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case ".odt": return "application/vnd.oasis.opendocument.text";
    case ".rtf": return "application/rtf";
    case ".txt": return "text/plain";
    case ".doc": return "application/msword";
    default: return "application/octet-stream";
  }
}

interface ParsedFileInfo {
  fileData: string; // base64
  fileName: string;
  mimeType: string;
  isText: boolean;
  extractedText?: string;
}

// Processes uploaded PDF, Word, and Image buffers
function processUploadedFile(buffer: Buffer, fileName: string, originalMimeType: string): ParsedFileInfo {
  const ext = path.extname(fileName).toLowerCase();

  // Validate buffer is not empty
  if (!buffer || buffer.length === 0) {
    throw new Error("Unable to process the uploaded file. The file appears to be empty or corrupted.");
  }

  // DOCX Handler
  if (ext === ".docx") {
    const text = extractTextFromDocx(buffer);
    if (!text || text.trim().length === 0) {
      throw new Error("Unable to process this Word document (.docx). Please ensure it contains readable text.");
    }
    return {
      fileData: "",
      fileName,
      mimeType: "text/plain",
      isText: true,
      extractedText: text,
    };
  }

  // Legacy DOC Handler
  if (ext === ".doc") {
    const text = extractTextFromDoc(buffer);
    if (!text || text.trim().length === 0) {
      throw new Error("Unable to process this Word document (.doc). Please ensure it contains readable text.");
    }
    return {
      fileData: "",
      fileName,
      mimeType: "text/plain",
      isText: true,
      extractedText: text,
    };
  }

  // Image Handlers
  if (ext === ".jpg" || ext === ".jpeg" || ext === ".png") {
    // Check image signature bounds roughly
    if (buffer.length < 4) {
      throw new Error("Unable to process the image. The file appears to be corrupted.");
    }
    const detectedMime = ext === ".png" ? "image/png" : "image/jpeg";
    return {
      fileData: buffer.toString("base64"),
      fileName,
      mimeType: detectedMime,
      isText: false,
    };
  }

  // PDF Handler
  if (ext === ".pdf") {
    // Check PDF signature %PDF-
    const header = buffer.toString("ascii", 0, 5);
    if (header !== "%PDF-") {
      throw new Error("Unable to process this PDF. The file structure is invalid or corrupted.");
    }

    // Check if password-protected (encrypted)
    if (buffer.includes("/Encrypt")) {
      throw new Error("Unable to process this PDF because it is password-protected/encrypted.");
    }

    return {
      fileData: buffer.toString("base64"),
      fileName,
      mimeType: "application/pdf",
      isText: false,
    };
  }

  throw new Error("Unsupported file format. Please upload a PDF, Word document, or Image file (.pdf, .doc, .docx, .jpg, .jpeg, .png).");
}

// 1. Universal Resume Parser API
app.post("/api/resume/parse", async (req, res) => {
  try {
    const { fileData, fileName, mimeType } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: "Missing fileData (base64 string)" });
    }

    // Convert incoming base64 payload back to buffer for universal parsing
    const fileBuffer = Buffer.from(fileData, "base64");
    const parsedFile = processUploadedFile(fileBuffer, fileName || "resume.pdf", mimeType || "application/pdf");

    const prompt = `You are an expert resume parser, professional ATS (Applicant Tracking System) recruiter, and career consultant.
Parse the resume content and extract all relevant candidate sections into a highly detailed JSON object.

If parsing an image format, execute flawless OCR first, clean up visual noise/misread symbols, and extract the complete text.

Extract the following:
1. Candidate Name (default to "Candidate" if not found)
2. Email address (default to "" if missing)
3. Phone number (default to "" if missing)
4. Summary (professional bio summary)
5. Categorized Skills:
   - technical (concrete technical tools, languages, software)
   - soft (interpersonal skills, communication, leadership)
   - others (extra competencies)
6. Experience (array of job entries: role, company, duration, achievements as an array of strings)
7. Projects (array of: title, techStack, description)
8. Education (array of: degree, institution, year, grade)
9. Certifications (array of strings)
10. Programming Languages (array of strings)
11. Soft Skills (array of strings)

In addition, compute the following professional ATS and Interview Diagnostics:
1. atsScore: A score from 0 to 100 assessing key terminology usage, active action verbs, and robust formatting depth.
2. completeness: A score from 0 to 100 assessing whether contact details, experience, projects, skills, and certifications are fully specified.
3. missingSections: List any standard recruiter sections that are empty or omitted (e.g., "Projects", "Certifications", "Professional Summary").
4. suggestedImprovements: Actionable tips to improve resume readability, keyword weight, and design presentation.
5. recommendedSkillsToLearn: Standard high-demand technologies or practices relevant to their career trajectory that are currently missing.
6. interviewReadinessScore: An estimated score from 0 to 100 measuring how prepared they are for a standard mock interview based on achievements.

Be precise and complete. Return only the JSON object matching the requested schema.`;

    let contents: any[] = [];
    if (parsedFile.isText && parsedFile.extractedText) {
      contents = [
        `You are parsing the following extracted text from a resume file:
---
${parsedFile.extractedText}
---
${prompt}`
      ];
    } else {
      const filePart = {
        inlineData: {
          data: parsedFile.fileData,
          mimeType: parsedFile.mimeType,
        },
      };
      contents = [filePart, prompt];
    }

    const response = await generateContentWithFallback({
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            summary: { type: Type.STRING },
            skills: {
              type: Type.OBJECT,
              properties: {
                technical: { type: Type.ARRAY, items: { type: Type.STRING } },
                soft: { type: Type.ARRAY, items: { type: Type.STRING } },
                others: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["technical", "soft"],
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["role", "company"],
              },
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING },
                },
                required: ["title", "description"],
              },
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING },
                  institution: { type: Type.STRING },
                  year: { type: Type.STRING },
                  grade: { type: Type.STRING },
                },
                required: ["degree", "institution"],
              },
            },
            certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
            programmingLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
            softSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            atsScore: { type: Type.NUMBER },
            completeness: { type: Type.NUMBER },
            missingSections: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedSkillsToLearn: { type: Type.ARRAY, items: { type: Type.STRING } },
            interviewReadinessScore: { type: Type.NUMBER }
          },
          required: [
            "name", "email", "phone", "summary", "skills", "experience", "projects", "education", 
            "certifications", "programmingLanguages", "softSkills", "atsScore", "completeness", 
            "missingSections", "suggestedImprovements", "recommendedSkillsToLearn", "interviewReadinessScore"
          ],
        },
      },
    });

    const parsedJson = JSON.parse(response.text || "{}");
    // Attach details about processed file format
    parsedJson.originalFileName = parsedFile.fileName;
    parsedJson.detectedMime = parsedFile.mimeType;
    parsedJson.isOCRProcessed = !parsedFile.isText && parsedFile.mimeType.startsWith("image/");
    parsedJson.uploadTime = new Date().toLocaleString();

    res.json(parsedJson);
  } catch (error: any) {
    console.error("Error parsing resume:", error);
    const userMessage = error?.message || "Unable to process the uploaded file. Please ensure it is a valid, readable resume.";
    res.status(500).json({ error: userMessage });
  }
});

// 2. AI Interview Question Agent API
app.post("/api/interview/chat", async (req, res) => {
  try {
    const { config, resumeContext, history, lastAnswer } = req.body;
    const ai = getGeminiClient();

    // Context preparation
    const configDesc = `
Job Role: ${config?.jobRole || "Software Engineer"}
Primary Language/Tech: ${config?.programmingLanguage || "General / Agnostic"}
Experience Level: ${config?.experienceLevel || "Entry Level"}
Difficulty Level: ${config?.difficulty || "Medium"}
Interview Type: ${config?.interviewType || "Technical"}
Mock Mode: ${config?.interviewMode || "Full Mock Interview"}
Target Company: ${config?.company || "Generic"}
`;

    const resumeInfo = resumeContext
      ? `Resume Context: ${JSON.stringify(resumeContext)}`
      : "No resume provided.";

    const systemInstruction = `You are a helpful, professional, and slightly challenging AI Interviewer / Recruiter.
Your goal is to conduct an interactive interview for the following job profile:
${configDesc}

Candidate's background:
${resumeInfo}

IMPORTANT RULES:
1. Ask exactly ONE question at a time.
2. Adapt your questioning style to the Target Company (${config?.company}) and selected Mock Mode (${config?.interviewMode}). For example:
   - System Design Interview: Ask architectural, scalability, throughput, and caching design questions.
   - Behavioral Interview: Style questions around the STAR model.
   - Coding Interview: Challenge them with algorithmic loops and optimizations.
   - Aptitude & Logical Reasoning: Pose clean logic/math riddles.
   - Group Discussion Practice: Ask them to structure an opening argument or point of debate.
   - Company-Specific: Match the difficulty and signature style of ${config?.company}.
3. If there's an answer from the candidate, review it internally, then follow up naturally. Ask intelligent progressive follow-up questions. If they are brief, ask them to clarify or elaborate on edge-cases, trade-offs, or complex definitions.
4. If this is the start of the interview (no history or history has only welcome), introduce yourself as a representative of ${config?.company || "our team"}, state the selected round mode, and ask the FIRST question.
5. Keep questions focused and appropriate for the level: ${config?.experienceLevel} and difficulty: ${config?.difficulty}.
6. Integrate questions based on their resume projects or skills if available, to perform Retrieval-Augmented Generation (RAG) style questioning.
7. Speak directly to the user as a human interviewer would. No markdown summaries, no checklists in your replies. Just your spoken words.`;

    const chatHistory = history || [];
    const contents: any[] = [];

    // Map history to contents for Gemini
    for (const h of chatHistory) {
      contents.push({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      });
    }

    if (lastAnswer) {
      contents.push({
        role: "user",
        parts: [{ text: lastAnswer }],
      });
    }

    const response = await generateContentWithFallback({
      contents: contents.length > 0 ? contents : "Hello, let's start the interview.",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in interview chat:", error);
    res.status(500).json({ error: error.message || "Failed to generate interview response" });
  }
});

// 3. Answer Evaluation API
app.post("/api/interview/evaluate", async (req, res) => {
  try {
    const { question, answer, config } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ error: "Missing question or answer" });
    }

    const ai = getGeminiClient();

    const evaluationPrompt = `You are an expert Interview Assessor and Speech/Communication Coach.
Evaluate the candidate's answer based on:
1. Technical correctness (or HR suitability)
2. Completeness and depth of details
3. Communication quality, sentence structure, fluency, and articulation
4. Inferred confidence (clarity, structuring, professionalism)
5. Vocabulary, grammar correctness, and response relevance
6. Structural logic (e.g., STAR method usage for behavioral prompts)

Context:
Job Role: ${config?.jobRole || "Software Engineer"}
Programming Language: ${config?.programmingLanguage || "General"}
Experience Level: ${config?.experienceLevel || "Entry"}
Difficulty: ${config?.difficulty || "Medium"}
Mock Mode: ${config?.interviewMode || "Full Mock"}
Company Target: ${config?.company || "Generic"}

Question: "${question}"
Candidate's Answer: "${answer}"

Provide a highly comprehensive constructive evaluation in JSON format matching the schema. Calculate numeric scores out of 10. For speakingPace, suggest "Slow", "Good", or "Fast". For overallCommunication, suggest "Excellent", "Very Good", "Good", "Satisfactory", or "Needs Improvement". In the coaching block, provide encouraging, actionable tips for better wording, stronger vocabulary, conciseness, STAR method structure, and common mistakes to avoid. Also, offer a highly polished, fully improved version of their response (improvedAnswer) for learning.`;

    const response = await generateContentWithFallback({
      contents: evaluationPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "A score out of 10" },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key strengths in the answer" },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of weaknesses or gaps" },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific steps to improve this response" },
            missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core concepts that were omitted" },
            communicationQuality: { type: Type.STRING, description: "Feedback on clarity, tone, and pacing" },
            confidenceText: { type: Type.STRING, description: "Assessment of confidence level inferred from content" },
            
            // Rich communication metrics
            communicationSkillsScore: { type: Type.NUMBER, description: "Score for communication flow from 1 to 10" },
            grammarScore: { type: Type.NUMBER, description: "Score for grammar accuracy from 1 to 10" },
            vocabularyScore: { type: Type.NUMBER, description: "Score for professional vocabulary from 1 to 10" },
            confidenceScore: { type: Type.NUMBER, description: "Score for speaking confidence from 1 to 10" },
            professionalismScore: { type: Type.NUMBER, description: "Score for professional demeanor and tone from 1 to 10" },
            clarityScore: { type: Type.NUMBER, description: "Score for response structure and clarity from 1 to 10" },
            speakingPace: { type: Type.STRING, description: "e.g. Slow, Good, Fast" },
            overallCommunication: { type: Type.STRING, description: "e.g. Excellent, Very Good, Good, Satisfactory, Needs Improvement" },
            responseRelevanceScore: { type: Type.NUMBER, description: "Score for relevance of the answer to the question from 1 to 10" },

            // AI Coach payload
            coaching: {
              type: Type.OBJECT,
              properties: {
                betterWording: { type: Type.STRING, description: "Detailed suggestion for better phrasing or structuring" },
                strongerVocabulary: { type: Type.STRING, description: "Suggested advanced technical or professional terms to use" },
                conciseness: { type: Type.STRING, description: "Feedback on how to make the answer more concise" },
                starUsage: { type: Type.STRING, description: "Guidance on how the STAR framework was used or could be applied" },
                confidenceTips: { type: Type.STRING, description: "Practical advice on projecting confidence and executive presence" },
                commonMistakesToAvoid: { type: Type.STRING, description: "Pointers on filler words or errors to bypass next time" },
                improvedAnswer: { type: Type.STRING, description: "A beautifully rewritten version of the candidate's answer" }
              },
              required: ["betterWording", "strongerVocabulary", "conciseness", "starUsage", "confidenceTips", "commonMistakesToAvoid", "improvedAnswer"]
            }
          },
          required: [
            "score", "strengths", "weaknesses", "improvements", "missingConcepts", "communicationQuality", "confidenceText",
            "communicationSkillsScore", "grammarScore", "vocabularyScore", "confidenceScore", "professionalismScore",
            "clarityScore", "speakingPace", "overallCommunication", "responseRelevanceScore", "coaching"
          ],
        },
      },
    });

    const parsedJson = JSON.parse(response.text || "{}");
    res.json(parsedJson);
  } catch (error: any) {
    console.error("Error evaluating answer:", error);
    res.status(500).json({ error: error.message || "Failed to evaluate answer" });
  }
});

// 4. Learning Recommendations API
app.post("/api/interview/recommendations", async (req, res) => {
  try {
    const { weakAreas, config } = req.body;
    const ai = getGeminiClient();

    const recommendationPrompt = `Based on the following areas of weakness or missing concepts:
${JSON.stringify(weakAreas || [])}

And the target job role: ${config?.jobRole || "Software Engineer"} (${config?.programmingLanguage || "General"}),
generate personalized learning recommendations.
Provide:
1. A list of 3-5 learning modules/topics with descriptions.
2. Suggested online search terms or resources.
3. A curated plan of study.

Format the output strictly as JSON.`;

    const response = await generateContentWithFallback({
      contents: recommendationPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  suggestedResources: { type: Type.ARRAY, items: { type: Type.STRING } },
                  estimatedTime: { type: Type.STRING },
                },
                required: ["title", "description", "suggestedResources", "estimatedTime"],
              },
            },
            studyPlan: { type: Type.STRING, description: "A high-level learning plan or advice" },
          },
          required: ["topics", "studyPlan"],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Error getting recommendations:", error);
    res.status(500).json({ error: error.message || "Failed to generate recommendations" });
  }
});

// 5. General AI Career Coach Chat API
app.post("/api/chat/general", async (req, res) => {
  try {
    const { message, history } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are an expert AI Technical & Career Interview Coach.
Your purpose is to help the candidate prepare for interviews, solve coding puzzles, review resume summaries, explain complex system designs (like scaling, load balancers, database architectures), or practice behavioral STAR stories.
Keep your answers highly practical, clean, clear, and structured. Use bullet points or code snippets when appropriate, but maintain an encouraging, professional, and mentoring tone. Feel free to use friendly engineering analogies. Always speak directly to the candidate.`;

    const chatHistory = history || [];
    const contents: any[] = [];

    // Map history to contents for Gemini
    for (const h of chatHistory) {
      contents.push({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      });
    }

    if (message) {
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });
    }

    const response = await generateContentWithFallback({
      contents: contents.length > 0 ? contents : "Hello, let's start the coaching session.",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in general AI coach chat:", error);
    res.status(500).json({ error: error.message || "Failed to generate coaching response" });
  }
});

// Vite Middleware for Development / Static serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
