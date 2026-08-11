"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { 
  ArrowLeft, 
  UploadCloud, 
  FileText, 
  X, 
  Loader2, 
  ChevronRight, 
  Sparkles,
  Layers,
  FileCheck,
  Plus
} from "lucide-react";

export default function NewAudit() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState("");

  // Exam Details Form state
  const [form, setForm] = useState({
    subject_code: "",
    subject_name: "",
    university: "Anna University",
    college: "",
    degree: "B.E. Computer Science and Engineering",
    regulation: "2021",
    semester: "III",
    exam_type: "Semester Examination",
    exam_date: "",
    register_number: "",
    max_marks: 100,
    pass_marks: 50,
  });

  // Files state
  const [questionPaper, setQuestionPaper] = useState<File | null>(null);
  const [answerScriptPages, setAnswerScriptPages] = useState<File[]>([]);
  const [scriptIsPdf, setScriptIsPdf] = useState(false);

  // File Input Refs
  const qpInputRef = useRef<HTMLInputElement>(null);
  const scriptInputRef = useRef<HTMLInputElement>(null);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name.includes("marks") ? parseInt(value) || 0 : value
    }));
  };

  // QP File Handling
  const handleQPUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setQuestionPaper(e.target.files[0]);
    }
  };

  const handleRemoveQP = () => {
    setQuestionPaper(null);
    if (qpInputRef.current) qpInputRef.current.value = "";
  };

  // Answer Script File Handling
  const handleScriptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      // Check if uploaded file is PDF
      const isPdf = filesArray.some(f => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
      
      if (isPdf) {
        // If PDF, limit to one document containing multiple pages
        setAnswerScriptPages([filesArray[0]]);
        setScriptIsPdf(true);
      } else {
        // If images, merge with existing lists
        setAnswerScriptPages(prev => [...prev, ...filesArray]);
        setScriptIsPdf(false);
      }
    }
  };

  const handleRemoveScriptPage = (index: number) => {
    const newList = [...answerScriptPages];
    newList.splice(index, 1);
    setAnswerScriptPages(newList);
    if (newList.length === 0 && scriptInputRef.current) {
      scriptInputRef.current.value = "";
    }
  };

  const handleReorder = (index: number, direction: "up" | "down") => {
    if (scriptIsPdf) return;
    const newList = [...answerScriptPages];
    if (direction === "up" && index > 0) {
      const temp = newList[index];
      newList[index] = newList[index - 1];
      newList[index - 1] = temp;
    } else if (direction === "down" && index < newList.length - 1) {
      const temp = newList[index];
      newList[index] = newList[index + 1];
      newList[index + 1] = temp;
    }
    setAnswerScriptPages(newList);
  };

  // Main Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject_code || !form.subject_name) {
      setError("Subject Code and Subject Name are required fields.");
      setActiveStep(1);
      return;
    }

    if (answerScriptPages.length === 0) {
      setError("Please upload at least one Answer Script document/page.");
      setActiveStep(3);
      return;
    }

    setLoading(true);
    setError("");
    setUploadProgress("Step 1/4: Registering audit metadata...");
    
    try {
      // 1. Create Audit record
      const audit = await api.createAudit(form);
      const auditId = audit.id;

      // 2. Upload Question Paper if selected
      if (questionPaper) {
        setUploadProgress("Step 2/4: Uploading Question Paper...");
        await api.uploadQuestionPaper(auditId, questionPaper);
      }

      // 3. Upload Answer Script pages
      setUploadProgress(`Step 3/4: Uploading ${answerScriptPages.length} Answer Script page(s)...`);
      await api.uploadAnswerScript(auditId, answerScriptPages);

      // 4. Trigger Analysis
      setUploadProgress("Step 4/4: Starting OCR & Audit engine...");
      await api.processAudit(auditId);

      // Redirect to interactive results page
      router.push(`/audit/${auditId}`);
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "An error occurred during submission. Verify backend connectivity.";
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => router.push("/dashboard")} 
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="text-xl font-bold font-outfit text-white">Create New Exam Audit</span>
        </div>
      </header>

      {/* Steps Indicator */}
      <div className="max-w-4xl w-full mx-auto px-6 pt-10">
        <div className="flex justify-between items-center max-w-lg mx-auto mb-10">
          <button 
            onClick={() => setActiveStep(1)} 
            className={`flex items-center space-x-2 text-sm font-semibold pb-2 border-b-2 transition ${activeStep === 1 ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"}`}
          >
            <span>1. Details</span>
          </button>
          <ChevronRight className="h-4 w-4 text-gray-700" />
          <button 
            onClick={() => setActiveStep(2)} 
            disabled={!form.subject_code}
            className={`flex items-center space-x-2 text-sm font-semibold pb-2 border-b-2 transition ${activeStep === 2 ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"}`}
          >
            <span>2. Question Paper</span>
          </button>
          <ChevronRight className="h-4 w-4 text-gray-700" />
          <button 
            onClick={() => setActiveStep(3)} 
            disabled={!form.subject_code}
            className={`flex items-center space-x-2 text-sm font-semibold pb-2 border-b-2 transition ${activeStep === 3 ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"}`}
          >
            <span>3. Answer Pages</span>
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-300 rounded-xl mb-8">
            {error}
          </div>
        )}

        {loading ? (
          <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center space-y-6 max-w-xl mx-auto shadow-xl">
            <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
            <h3 className="text-lg font-bold text-white">Uploading & Registering Files</h3>
            <p className="text-gray-400 text-sm text-center">{uploadProgress}</p>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full animate-pulse-slow w-[65%]" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto pb-20">
            
            {/* STEP 1: EXAM DETAILS FORM */}
            {activeStep === 1 && (
              <div className="glass-panel p-8 rounded-2xl space-y-6">
                <div className="flex items-center space-x-2 pb-4 border-b border-white/5">
                  <FileText className="h-5 w-5 text-indigo-400" />
                  <h3 className="font-bold text-lg text-white">University Examination Details</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  {/* Subject Code (Mandatory) */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Subject Code *</label>
                    <input 
                      type="text" 
                      name="subject_code"
                      value={form.subject_code}
                      onChange={handleFormChange}
                      placeholder="e.g. CS3401" 
                      required
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Subject Name (Mandatory) */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Subject Name *</label>
                    <input 
                      type="text" 
                      name="subject_name"
                      value={form.subject_name}
                      onChange={handleFormChange}
                      placeholder="e.g. Data Structures" 
                      required
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* University */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">University</label>
                    <input 
                      type="text" 
                      name="university"
                      value={form.university}
                      onChange={handleFormChange}
                      placeholder="e.g. Anna University" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* College */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">College</label>
                    <input 
                      type="text" 
                      name="college"
                      value={form.college}
                      onChange={handleFormChange}
                      placeholder="e.g. College of Engineering, Guindy" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Degree */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Degree / Program</label>
                    <input 
                      type="text" 
                      name="degree"
                      value={form.degree}
                      onChange={handleFormChange}
                      placeholder="e.g. B.E. Computer Science" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Regulation */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Regulation</label>
                    <input 
                      type="text" 
                      name="regulation"
                      value={form.regulation}
                      onChange={handleFormChange}
                      placeholder="e.g. 2021" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Semester */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Semester</label>
                    <input 
                      type="text" 
                      name="semester"
                      value={form.semester}
                      onChange={handleFormChange}
                      placeholder="e.g. III" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Register Number */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Register Number (Optional)</label>
                    <input 
                      type="text" 
                      name="register_number"
                      value={form.register_number}
                      onChange={handleFormChange}
                      placeholder="e.g. 810021104056" 
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Max Marks */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Maximum Marks</label>
                    <input 
                      type="number" 
                      name="max_marks"
                      value={form.max_marks}
                      onChange={handleFormChange}
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Pass Marks */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Pass Marks</label>
                    <input 
                      type="number" 
                      name="pass_marks"
                      value={form.pass_marks}
                      onChange={handleFormChange}
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Exam Date */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Exam Date</label>
                    <input 
                      type="date" 
                      name="exam_date"
                      value={form.exam_date}
                      onChange={handleFormChange}
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Exam Type */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Exam Type</label>
                    <select 
                      name="exam_type"
                      value={form.exam_type}
                      onChange={handleFormChange}
                      className="bg-[#111827] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Semester Examination">Semester Examination</option>
                      <option value="Internal Assessment">Internal Assessment</option>
                      <option value="Mock Examination">Mock Examination</option>
                      <option value="Revaluation Script Review">Revaluation Script Review</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button 
                    type="button" 
                    onClick={() => setActiveStep(2)}
                    disabled={!form.subject_code || !form.subject_name}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl text-sm flex items-center transition"
                  >
                    Continue to Question Paper
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: UPLOAD QUESTION PAPER */}
            {activeStep === 2 && (
              <div className="glass-panel p-8 rounded-2xl space-y-6">
                <div className="flex items-center space-x-2 pb-4 border-b border-white/5">
                  <UploadCloud className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h3 className="font-bold text-lg text-white">Upload Question Paper</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Optional. Helps the AI audit map answer content to expected questions.</p>
                  </div>
                </div>

                {!questionPaper ? (
                  <div 
                    onClick={() => qpInputRef.current?.click()}
                    className="border-2 border-dashed border-white/10 hover:border-indigo-500/50 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer bg-white/5 hover:bg-white/10 transition"
                  >
                    <UploadCloud className="h-10 w-10 text-gray-500 mb-3" />
                    <span className="text-sm font-semibold text-gray-300">Drag and drop file, or click to browse</span>
                    <span className="text-xs text-gray-500 mt-1">Supports PDF, JPG, PNG (Max 5MB)</span>
                    <input 
                      type="file" 
                      ref={qpInputRef}
                      onChange={handleQPUpload}
                      accept="application/pdf,image/*"
                      className="hidden" 
                    />
                  </div>
                ) : (
                  <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileCheck className="h-6 w-6 text-emerald-400" />
                      <div>
                        <p className="text-sm font-semibold text-white">{questionPaper.name}</p>
                        <p className="text-xs text-gray-400">{(questionPaper.size / 1024 / 1024).toFixed(2)} MB | Question Paper</p>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={handleRemoveQP}
                      className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="flex justify-between pt-4 border-t border-white/5">
                  <button 
                    type="button" 
                    onClick={() => setActiveStep(1)}
                    className="glass-card hover:bg-white/5 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition"
                  >
                    Back to Details
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setActiveStep(3)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white px-5 py-2.5 rounded-xl flex items-center transition"
                  >
                    Continue to Answer Pages
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: UPLOAD ANSWER SCRIPT */}
            {activeStep === 3 && (
              <div className="glass-panel p-8 rounded-2xl space-y-6">
                <div className="flex items-center space-x-2 pb-4 border-b border-white/5">
                  <Layers className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h3 className="font-bold text-lg text-white">Upload Answer Script Pages</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Mandatory. Upload either a single multi-page PDF document or individual scanned page images.</p>
                  </div>
                </div>

                {answerScriptPages.length === 0 ? (
                  <div 
                    onClick={() => scriptInputRef.current?.click()}
                    className="border-2 border-dashed border-white/10 hover:border-indigo-500/50 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer bg-white/5 hover:bg-white/10 transition"
                  >
                    <UploadCloud className="h-10 w-10 text-gray-500 mb-3" />
                    <span className="text-sm font-semibold text-gray-300">Drag and drop multi-page PDF or individual page images</span>
                    <span className="text-xs text-gray-500 mt-1">Supports PDF, JPG, JPEG, PNG</span>
                    <input 
                      type="file" 
                      ref={scriptInputRef}
                      onChange={handleScriptUpload}
                      multiple
                      accept="application/pdf,image/*"
                      className="hidden" 
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Add more pages button */}
                    {!scriptIsPdf && (
                      <button 
                        type="button"
                        onClick={() => scriptInputRef.current?.click()}
                        className="bg-white/5 hover:bg-white/10 text-xs font-semibold px-4 py-2 border border-white/10 rounded-lg text-white transition flex items-center"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" /> Add More Pages
                        <input 
                          type="file" 
                          ref={scriptInputRef}
                          onChange={handleScriptUpload}
                          multiple
                          accept="image/*"
                          className="hidden" 
                        />
                      </button>
                    )}

                    {/* Page List */}
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                      {answerScriptPages.map((file, idx) => (
                        <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="bg-indigo-600 text-white font-bold h-6 w-6 rounded-full flex items-center justify-center text-xs">
                              {idx + 1}
                            </div>
                            <div className="truncate max-w-[200px] sm:max-w-sm">
                              <p className="text-sm font-semibold text-white truncate">{file.name}</p>
                              <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB | {scriptIsPdf ? "Multi-page PDF Document" : "Image Page"}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {/* Reorder controls for individual images */}
                            {!scriptIsPdf && (
                              <>
                                <button 
                                  type="button" 
                                  onClick={() => handleReorder(idx, "up")}
                                  disabled={idx === 0}
                                  className="text-xs text-gray-500 hover:text-white disabled:opacity-30 transition px-1"
                                >
                                  ▲
                                </button>
                                <button 
                                  type="button" 
                                  onClick={() => handleReorder(idx, "down")}
                                  disabled={idx === answerScriptPages.length - 1}
                                  className="text-xs text-gray-500 hover:text-white disabled:opacity-30 transition px-1"
                                >
                                  ▼
                                </button>
                              </>
                            )}
                            <button 
                              type="button" 
                              onClick={() => handleRemoveScriptPage(idx)}
                              className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-4 border-t border-white/5">
                  <button 
                    type="button" 
                    onClick={() => setActiveStep(2)}
                    className="glass-card hover:bg-white/5 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition"
                  >
                    Back to QP
                  </button>
                  
                  <button 
                    type="submit" 
                    disabled={answerScriptPages.length === 0}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-sm font-semibold text-white px-6 py-2.5 rounded-xl flex items-center transition shadow-lg shadow-emerald-600/10"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Start Valuation Audit
                  </button>
                </div>
              </div>
            )}

          </form>
        )}
      </div>
    </div>
  );
}
