export interface User {
  username: string;
  email: string;
  fullName: string;
}

export interface ResumeContext {
  name: string;
  email?: string;
  phone?: string;
  summary: string;
  skills: {
    technical: string[];
    soft: string[];
    others?: string[];
  };
  experience: Array<{
    role: string;
    company: string;
    duration: string;
    achievements: string[];
  }>;
  projects: Array<{
    title: string;
    techStack: string[];
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
    grade?: string;
  }>;
  certifications: string[];
  programmingLanguages?: string[];
  softSkills?: string[];
  atsScore?: number;
  completeness?: number;
  missingSections?: string[];
  suggestedImprovements?: string[];
  recommendedSkillsToLearn?: string[];
  interviewReadinessScore?: number;
  originalFileName?: string;
  detectedMime?: string;
  isOCRProcessed?: boolean;
  uploadTime?: string;
  fileSizeText?: string;
}

export interface InterviewConfig {
  jobRole: string;
  programmingLanguage: string;
  experienceLevel: "Entry Level" | "Mid Level" | "Senior Level";
  difficulty: "Easy" | "Medium" | "Hard";
  interviewType: "Technical" | "HR" | "Hybrid";
  numberOfQuestions: number;
  interviewMode?: string;
  company?: string;
  voiceEnabled?: boolean;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  evaluated?: {
    score: number;
    strengths: string[];
    weaknesses: string[];
    improvements: string[];
    missingConcepts: string[];
    communicationQuality: string;
    confidenceText: string;
    
    // Voice & communication evaluation scores
    communicationSkillsScore?: number;
    grammarScore?: number;
    vocabularyScore?: number;
    confidenceScore?: number;
    professionalismScore?: number;
    clarityScore?: number;
    speakingPace?: string;
    overallCommunication?: string;
    responseRelevanceScore?: number;

    // AI Communication Coach properties
    coaching?: {
      betterWording?: string;
      strongerVocabulary?: string;
      conciseness?: string;
      starUsage?: string;
      confidenceTips?: string;
      commonMistakesToAvoid?: string;
      improvedAnswer?: string;
    };
  };
}

export interface InterviewSession {
  id: string;
  date: string;
  config: InterviewConfig;
  messages: Message[];
  status: "idle" | "ongoing" | "completed";
  currentQuestionIndex: number;
  overallScore?: number;
  evaluations?: any[];
}

export interface RecommendationTopic {
  title: string;
  description: string;
  suggestedResources: string[];
  estimatedTime: string;
}

export interface LearningRecommendations {
  topics: RecommendationTopic[];
  studyPlan: string;
}
