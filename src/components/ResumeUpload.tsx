import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Briefcase, 
  GraduationCap, 
  Award, 
  Terminal, 
  Flame, 
  User, 
  Check, 
  ChevronRight, 
  TrendingUp, 
  Trash2, 
  Mail, 
  Phone,
  Layers,
  Sparkles,
  Zap,
  BookOpen
} from "lucide-react";
import { ResumeContext } from "../types";

interface ResumeUploadProps {
  resume: ResumeContext | null;
  onUploadSuccess: (parsedResume: ResumeContext) => void;
  onClearResume?: () => void;
}

export default function ResumeUpload({ resume, onUploadSuccess, onClearResume }: ResumeUploadProps) {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [usePaste, setUsePaste] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "extracted">("dashboard");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<"pdf" | "image" | "word" | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  // Allowed file extensions
  const allowedExtensions = [".pdf", ".docx", ".doc", ".jpg", ".jpeg", ".png"];

  const getFriendlyFileType = (fileName: string): string => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf": return "PDF Document";
      case "docx":
      case "doc": return "Microsoft Word Document";
      case "jpg":
      case "jpeg":
      case "png": return "Image File (OCR)";
      default: return "Supported Document";
    }
  };

  const validateAndProcessFile = (file: File) => {
    setError("");
    const fileName = file.name;
    const ext = "." + fileName.split(".").pop()?.toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      setError("Unsupported format. Please upload PDF, Word (.docx, .doc), or Image (.jpg, .jpeg, .png) resumes only.");
      return;
    }
    triggerUpload(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const triggerUpload = async (uploadedFile: File) => {
    setLoading(true);
    setError("");
    setUploadProgress(10);

    const ext = "." + uploadedFile.name.split(".").pop()?.toLowerCase();
    if (ext === ".pdf") {
      setPreviewType("pdf");
    } else if (ext === ".docx" || ext === ".doc") {
      setPreviewType("word");
    } else if (ext === ".jpg" || ext === ".jpeg" || ext === ".png") {
      setPreviewType("image");
    }

    // Create Object URL for preview if supported
    if (window.URL && typeof window.URL.createObjectURL === "function") {
      try {
        if (pdfPreviewUrl) {
          URL.revokeObjectURL(pdfPreviewUrl);
        }
        const previewUrl = URL.createObjectURL(uploadedFile);
        setPdfPreviewUrl(previewUrl);
      } catch (e) {
        console.warn("Could not create object URL for preview:", e);
      }
    }

    try {
      // Simulate reading/parsing increments
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 85) {
            clearInterval(progressInterval);
            return 85;
          }
          return prev + 12;
        });
      }, 150);

      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(",")[1];
          
          const response = await fetch("/api/resume/parse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData: base64Data,
              fileName: uploadedFile.name,
              mimeType: uploadedFile.type || "application/octet-stream"
            })
          });

          clearInterval(progressInterval);
          setUploadProgress(95);

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Failed to process and parse this resume format.");
          }

          const data = await response.json();
          const sizeInMB = uploadedFile.size / (1024 * 1024);
          data.fileSizeText = sizeInMB < 0.1 ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : `${sizeInMB.toFixed(2)} MB`;
          
          setUploadProgress(100);
          setTimeout(() => {
            onUploadSuccess(data);
            setLoading(false);
          }, 300);
        } catch (innerErr: any) {
          clearInterval(progressInterval);
          setError(innerErr.message || "Failed parsing the resume file structure.");
          setLoading(false);
        }
      };

      reader.onerror = () => {
        clearInterval(progressInterval);
        setError("Failed to read file buffer.");
        setLoading(false);
      };

      reader.readAsDataURL(uploadedFile);

    } catch (err: any) {
      setError(err.message || "An error occurred while uploading. Please try again with a valid PDF.");
      setLoading(false);
    }
  };

  const handleClearResume = () => {
    if (onClearResume) {
      onClearResume();
    } else {
      localStorage.removeItem("prep_resume");
      window.location.reload();
    }
  };

  const renderRadialProgress = (value: number, colorClass: string, label: string) => {
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (Math.min(value, 100) / 100) * circumference;

    return (
      <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-center">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r={radius}
              className="stroke-slate-100 dark:stroke-slate-700 fill-none"
              strokeWidth="6"
            />
            <circle
              cx="40"
              cy="40"
              r={radius}
              className={`fill-none transition-all duration-1000 ease-out ${colorClass}`}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-sm font-extrabold text-slate-800 dark:text-slate-100">
            {value}%
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mt-2">
          {label}
        </span>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 pb-20 transition-all duration-200">
      
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Universal Resume Grounding
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans max-w-xl">
            Upload your PDF, Word, or Image resume. We automatically extract and index achievements to build vector embeddings for semantic RAG retrieval.
          </p>
        </div>
        
        {resume && (
          <button
            onClick={handleClearResume}
            className="px-3.5 py-1.5 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 hover:text-red-600 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer self-start md:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge RAG Index</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 text-xs px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-sans font-semibold">Upload Failure: {error}</span>
        </div>
      )}

      {/* Main Upload Area (Only show if no resume parsed, or if force uploading) */}
      {!resume && !loading && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-center space-y-6 ${
            dragActive
              ? "border-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20 shadow-inner scale-[0.99]"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx,.doc,image/jpeg,image/png"
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/30">
            <Upload className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
              📄 Upload Resume
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Supported Formats: <span className="font-semibold text-slate-600 dark:text-slate-300">PDF • DOC • DOCX • JPG • PNG</span>
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium pt-1">
              or <span className="text-indigo-600 dark:text-indigo-400 underline font-bold">Click to Browse Files</span>
            </p>
          </div>
        </div>
      )}

      {/* Uploading Status Progress Block */}
      {loading && (
        <div className="border border-slate-100 dark:border-slate-800 p-8 flex flex-col items-center justify-center space-y-6 bg-white dark:bg-slate-900 rounded-3xl shadow-lg">
          <Loader2 className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin" />
          
          <div className="text-center space-y-2 max-w-md">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wide">
              Analyzing & Grounding Candidate Context
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-sans leading-relaxed">
              Gemini is running real-time OCR, formatting achievements, and syncing semantic vector databases...
            </p>
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-[10px] font-mono text-center text-slate-500 dark:text-slate-400">
              {uploadProgress}% processed
            </p>
          </div>
        </div>
      )}

      {/* Interactive Resume Dashboard / Preview Tabs */}
      {resume && !loading && (
        <div className="space-y-6">
          
          {/* Resume Upload Confirmation Alert */}
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Check className="w-4 h-4 stroke-[3px]" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Resume uploaded successfully.</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <span>File: {resume.originalFileName || "resume.pdf"}</span>
                  <span>•</span>
                  <span>Type: {getFriendlyFileType(resume.originalFileName || "")}</span>
                  <span>•</span>
                  <span>Size: {resume.fileSizeText || "32 KB"}</span>
                </div>
              </div>
            </div>
            {resume.uploadTime && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono self-end sm:self-auto">
                🕒 Indexed: {resume.uploadTime}
              </span>
            )}
          </div>

          {/* Resume Visual Preview Card */}
          {pdfPreviewUrl && (
            <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                    📄 {previewType === "image" ? "Image Visual Confirmation" : previewType === "word" ? "Document Confirmation" : "PDF Visual Confirmation"}
                  </h3>
                </div>
                {(previewType === "pdf" || previewType === "image") && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.open(pdfPreviewUrl, "_blank")}
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span>Open Full Screen ↗</span>
                    </button>
                  </div>
                )}
              </div>
              <div className="w-full h-80 bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-inner flex items-center justify-center">
                {previewType === "image" ? (
                  <img
                    src={pdfPreviewUrl}
                    alt="Uploaded Resume"
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain p-2"
                  />
                ) : previewType === "word" ? (
                  <div className="text-center p-6 space-y-4 max-w-sm">
                    <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto border border-blue-100 dark:border-blue-900/30 animate-pulse">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {resume?.originalFileName || "Word Document"}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        Microsoft Word format parsed successfully. Ready for grounding.
                      </p>
                    </div>
                  </div>
                ) : (
                  <object
                    data={pdfPreviewUrl}
                    type="application/pdf"
                    className="w-full h-full"
                  >
                    <iframe
                      src={pdfPreviewUrl}
                      className="w-full h-full border-none"
                      title="PDF Resume Preview"
                    />
                  </object>
                )}
              </div>
            </div>
          )}

          {/* Navigation Tab Toggles */}
          <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 pb-px">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`pb-3 text-xs font-bold uppercase transition-all relative cursor-pointer flex items-center gap-1.5 ${
                activeTab === "dashboard" ? "text-indigo-600 dark:text-indigo-400 font-extrabold" : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Interactive Resume Dashboard</span>
              {activeTab === "dashboard" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400" />}
            </button>
            <button
              onClick={() => setActiveTab("extracted")}
              className={`pb-3 text-xs font-bold uppercase transition-all relative cursor-pointer flex items-center gap-1.5 ${
                activeTab === "extracted" ? "text-indigo-600 dark:text-indigo-400 font-extrabold" : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Extracted Details & Suggestions</span>
              {activeTab === "extracted" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400" />}
            </button>
          </div>

          {activeTab === "dashboard" && (
            <div className="space-y-6">
              
              {/* ATS Scores Gauge Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {renderRadialProgress(resume.atsScore || 78, "stroke-indigo-600 dark:stroke-indigo-500", "ATS Compatibility")}
                {renderRadialProgress(resume.completeness || 85, "stroke-emerald-500 dark:stroke-emerald-400", "Resume Completeness")}
                {renderRadialProgress(resume.interviewReadinessScore || 70, "stroke-cyan-500 dark:stroke-cyan-400", "Interview Readiness")}
              </div>

              {/* Bento Grid Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Identified Skills Card */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 lg:col-span-2">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <Terminal className="w-4.5 h-4.5 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Skills & Programming Languages found
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {resume.programmingLanguages && resume.programmingLanguages.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider block">Programming Languages</span>
                        <div className="flex flex-wrap gap-1.5">
                          {resume.programmingLanguages.map((lang, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-indigo-500/10 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-500/10 rounded-lg text-xs font-medium">
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Technical Expertise</span>
                      <div className="flex flex-wrap gap-1.5">
                        {resume.skills.technical.map((sk, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-medium">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {(resume.skills.soft?.length > 0 || resume.softSkills?.length > 0) && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Soft Competencies</span>
                        <div className="flex flex-wrap gap-1.5">
                          {(resume.softSkills || resume.skills.soft).map((sk, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-cyan-500/5 dark:bg-cyan-950/20 text-cyan-700 dark:text-cyan-400 border border-cyan-500/10 rounded-lg text-xs font-medium">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recommended Skills to Learn */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <Flame className="w-4.5 h-4.5 text-amber-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Recommended skills to learn
                    </h3>
                  </div>

                  {resume.recommendedSkillsToLearn && resume.recommendedSkillsToLearn.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-sans leading-relaxed">
                        To match high-paying job specs, expand your portfolio with:
                      </p>
                      <div className="grid gap-2">
                        {resume.recommendedSkillsToLearn.map((skill, idx) => (
                          <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800/80 font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                            <span className="font-semibold">{skill}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No recommended skill gaps identified.</p>
                  )}
                </div>

              </div>

              {/* Work Experience Timeline */}
              <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
                <div className="flex items-center gap-2 pb-2">
                  <Briefcase className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                    Extracted Work Experience Timeline
                  </h3>
                </div>

                <div className="space-y-6 relative pl-4 border-l border-slate-100 dark:border-slate-800 ml-2">
                  {resume.experience && resume.experience.length > 0 ? (
                    resume.experience.map((exp, idx) => (
                      <div key={idx} className="relative space-y-2">
                        {/* Dot marker */}
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 ring-4 ring-white dark:ring-slate-800" />
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            {exp.role} <span className="text-indigo-600 dark:text-indigo-400">@ {exp.company}</span>
                          </h4>
                          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 font-mono bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 rounded-full">
                            {exp.duration}
                          </span>
                        </div>

                        {exp.achievements && exp.achievements.length > 0 && (
                          <ul className="space-y-1 pl-4 list-disc text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
                            {exp.achievements.map((ach, aIdx) => (
                              <li key={aIdx}>{ach}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic pl-2">No work experience entries extracted.</p>
                  )}
                </div>
              </div>

              {/* Education & Certifications Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Education Card */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <GraduationCap className="w-5 h-5 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Education History
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {resume.education && resume.education.length > 0 ? (
                      resume.education.map((edu, idx) => (
                        <div key={idx} className="flex justify-between items-start text-xs border-b border-slate-50 dark:border-slate-800/50 pb-2 last:border-none">
                          <div className="space-y-1">
                            <p className="font-bold text-slate-800 dark:text-slate-100">{edu.degree}</p>
                            <p className="text-[10px] text-slate-400">{edu.institution}</p>
                            {edu.grade && <p className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">Grade: {edu.grade}</p>}
                          </div>
                          <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold text-[10px]">{edu.year}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No education entries found.</p>
                    )}
                  </div>
                </div>

                {/* Certifications Card */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <Award className="w-5 h-5 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Certifications
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {resume.certifications && resume.certifications.length > 0 ? (
                      resume.certifications.map((cert, idx) => (
                        <span key={idx} className="text-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 border border-slate-100 dark:border-slate-800 rounded-xl font-medium">
                          🏆 {cert}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No certifications extracted.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {activeTab === "extracted" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
              
              {/* Left Column: Core Contact & Bio */}
              <div className="space-y-6 lg:col-span-2">
                
                {/* Contact Card */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800/50">
                    <User className="w-4 h-4 text-slate-400" /> Grounded Candidate Profile Info
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">PRIMARY NAME</span>
                      <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase">{resume.name}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">EMAIL ADDRESS</span>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" /> {resume.email || "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">PHONE NUMBER</span>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" /> {resume.phone || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Bio Summary */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                  <span className="text-[10px] font-mono font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block">Grounded Resume Summary</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans font-medium">
                    {resume.summary}
                  </p>
                </div>

                {/* Extra Projects List */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <span className="text-[10px] font-mono font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block">Identified Technical Projects</span>
                  <div className="space-y-3">
                    {resume.projects && resume.projects.length > 0 ? (
                      resume.projects.map((proj, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{proj.title}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans leading-relaxed">{proj.description}</p>
                          {proj.techStack && proj.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1.5">
                              {proj.techStack.map((st, sidx) => (
                                <span key={sidx} className="text-[9px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded">
                                  {st}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No specific projects identified</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: ATS Score, Missing Sections & Suggested Improvements */}
              <div className="space-y-6">
                
                {/* ATS Suggested Improvements Card */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      ATS Suggested Improvements
                    </h3>
                  </div>

                  {resume.suggestedImprovements && resume.suggestedImprovements.length > 0 ? (
                    <div className="space-y-3">
                      {resume.suggestedImprovements.map((imp, idx) => (
                        <div key={idx} className="flex gap-2.5 text-xs font-sans text-slate-600 dark:text-slate-300 leading-relaxed">
                          <span className="text-amber-500 shrink-0 font-bold">💡</span>
                          <p>{imp}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-600">Great! Your resume layout is outstanding.</p>
                  )}
                </div>

                {/* Missing Sections Checklist */}
                <div className="bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/60 pb-3">
                    <AlertCircle className="w-4.5 h-4.5 text-red-500" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Omitted / Missing Sections
                    </h3>
                  </div>

                  {resume.missingSections && resume.missingSections.length > 0 ? (
                    <div className="space-y-2.5">
                      <p className="text-[11px] text-slate-400">
                        Recruiters looking at your profile might struggle with missing:
                      </p>
                      <div className="grid gap-2">
                        {resume.missingSections.map((sec, idx) => (
                          <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-red-50/50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/40 rounded-xl text-xs font-semibold">
                            <span>❌</span>
                            <span>{sec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold font-sans">
                      <span>✨</span>
                      <span>100% of standard sections found!</span>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
