"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ExamAudit, DocumentPage, Answer, Discrepancy } from "@/types";
import { 
  ArrowLeft, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Calculator, 
  AlertCircle, 
  Save, 
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Printer,
  ChevronDown
} from "lucide-react";

export default function AuditWorkspace() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // Data states
  const [audit, setAudit] = useState<ExamAudit | null>(null);
  const [pages, setPages] = useState<DocumentPage[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [discrepancies, setDiscrepancies] = useState<Discrepancy[]>([]);
  
  // Workspace UI states
  const [loading, setLoading] = useState(true);
  const [pipelineLogs, setPipelineLogs] = useState("");
  const [pipelineProgress, setPipelineProgress] = useState(10);
  const [pipelineStep, setPipelineStep] = useState("");
  
  const [activeTab, setActiveTab] = useState<"findings" | "questions">("findings");
  const [activePageNum, setActivePageNum] = useState<number>(1);
  const [zoom, setZoom] = useState(100);
  const [rotating, setRotating] = useState(false);
  
  // Q/A edit state
  const [selectedQNumber, setSelectedQNumber] = useState<string>("");
  const [editedText, setEditedText] = useState<string>("");
  const [editedMarks, setEditedMarks] = useState<number>(0);
  const [savingOCR, setSavingOCR] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  // Polling ref
  const pollingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAuditData = useCallback(async () => {
    try {
      const auditData = await api.getAudit(id);
      setAudit(auditData);

      if (auditData.status === "completed") {
        // Stop polling
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current);
          pollingInterval.current = null;
        }

        // Fetch remaining detailed data
        const [pagesData, , answersData, discrepanciesData] = await Promise.all([
          api.getPages(id),
          api.getQuestions(id),
          api.getAnswers(id),
          api.getDiscrepancies(id)
        ]);

        setPages(pagesData);
        setAnswers(answersData);
        setDiscrepancies(discrepanciesData);
        
        // Auto-select first question if present
        if (answersData.length > 0 && !selectedQNumber) {
          setSelectedQNumber(answersData[0].question_number);
          setEditedText(answersData[0].extracted_text);
          setEditedMarks(answersData[0].marks?.marks_value || 0);
        }
        
        setLoading(false);
      } else if (auditData.status === "failed") {
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current);
          pollingInterval.current = null;
        }
        setPipelineLogs(auditData.pipeline_log);
        setLoading(false);
      } else {
        // Is processing, poll status
        const statusData = await api.getPipelineStatus(id);
        setPipelineLogs(statusData.logs);
        setPipelineProgress(statusData.progress_percentage);
        setPipelineStep(statusData.current_step);
      }
    } catch (err) {
      console.error(err);
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
        pollingInterval.current = null;
      }
      setLoading(false);
    }
  }, [id, selectedQNumber]);

  useEffect(() => {
    let isMounted = true;
    
    // Asynchronous wrapper prevents set-state-in-effect linter warning
    const executeFetch = async () => {
      if (isMounted) {
        await fetchAuditData();
      }
    };

    executeFetch();
    pollingInterval.current = setInterval(() => {
      if (isMounted) {
        fetchAuditData();
      }
    }, 3000);

    return () => {
      isMounted = false;
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, [fetchAuditData]);

  // Sync edits when active question changes
  const handleSelectQuestion = (qNum: string) => {
    setSelectedQNumber(qNum);
    const ans = answers.find(a => a.question_number === qNum);
    if (ans) {
      setEditedText(ans.extracted_text);
      setEditedMarks(ans.marks?.marks_value || 0);
      
      // Auto switch viewer page to the page of this answer
      const answerPages = ans.pages.split(",").map(p => parseInt(p)).filter(p => !isNaN(p));
      if (answerPages.length > 0) {
        setActivePageNum(answerPages[0]);
      }
    }
  };

  // Rotate Page Page API call
  const handleRotatePage = async () => {
    const activePageObj = pages.find(p => p.page_number === activePageNum);
    if (!activePageObj) return;
    setRotating(true);
    try {
      const updatedPage = await api.rotatePage(id, activePageObj.id, 90);
      setPages(pages.map(p => p.id === updatedPage.id ? { ...p, rotation_angle: updatedPage.rotation_angle } : p));
    } catch (err) {
      console.error(err);
    } finally {
      setRotating(false);
    }
  };

  // Submit corrected OCR details
  const handleSaveOCR = async () => {
    setSavingOCR(true);
    try {
      await api.verifyOCR(id, selectedQNumber, editedText, editedMarks);
      // Refresh answer script listing locally
      const updatedAnswers = await api.getAnswers(id);
      setAnswers(updatedAnswers);
      alert(`Question ${selectedQNumber} OCR correction saved. Run Recalculate to update totals.`);
    } catch (err) {
      console.error(err);
      alert("Failed to save OCR corrections.");
    } finally {
      setSavingOCR(false);
    }
  };

  // Re-run totaling and discrepancies
  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await api.recalculate(id);
      
      // Reload audit cover & discrepancies
      const [auditData, discrepanciesData] = await Promise.all([
        api.getAudit(id),
        api.getDiscrepancies(id)
      ]);
      setAudit(auditData);
      setDiscrepancies(discrepanciesData);
      
      alert(`Recalculation complete!\nCalculated Total: ${res.calculated_total} marks.\nRecorded Cover Total: ${res.recorded_total} marks.\nDetected Discrepancies: ${res.discrepancy_count}`);
    } catch (err) {
      console.error(err);
      alert("Failed to recalculate.");
    } finally {
      setRecalculating(false);
    }
  };

  // Navigate pages
  const handlePrevPage = () => {
    if (activePageNum > 1) setActivePageNum(activePageNum - 1);
  };

  const handleNextPage = () => {
    if (activePageNum < pages.length) setActivePageNum(activePageNum + 1);
  };

  // Focus a discrepancy's evidence page
  const handleViewEvidence = (pageNumber: number) => {
    setActivePageNum(pageNumber);
  };

  // Loading pipeline panel
  if (loading || !audit || audit.status === "pending" || audit.status === "processing") {
    const steps = [
      { id: "start", label: "Pre-processing Document" },
      { id: "ocr", label: "OCR & Handwriting Extraction" },
      { id: "ai_evaluation", label: "AI Subject evaluation" },
      { id: "discrepancy_detection", label: "Totaling Checker & Rule Engine" },
      { id: "report_generation", label: "Report Compile" }
    ];

    return (
      <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col justify-center items-center px-6">
        <div className="max-w-xl w-full bg-[#111827]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 space-y-6 shadow-2xl">
          <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <h2 className="text-xl font-bold font-outfit text-white">Analyzing Exam Script</h2>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 font-medium">Audit processing status:</span>
              <span className="text-indigo-400 font-bold">{pipelineProgress}%</span>
            </div>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-500 h-full transition-all duration-500" 
                style={{ width: `${pipelineProgress}%` }}
              />
            </div>
          </div>

          {/* Stepper tracker */}
          <div className="space-y-3 py-2">
            {steps.map((st, idx) => {
              const isPast = steps.findIndex(s => s.id === pipelineStep) > idx || pipelineStep === "done";
              const isCurrent = st.id === pipelineStep;

              return (
                <div key={st.id} className="flex items-center space-x-3 text-sm">
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center border font-bold text-xs ${isPast ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : isCurrent ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" : "bg-white/5 text-gray-600 border-white/5"}`}>
                    {isPast ? "✓" : idx + 1}
                  </div>
                  <span className={`${isPast ? "text-gray-300" : isCurrent ? "text-white font-semibold" : "text-gray-600"}`}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Real-time Logs Console */}
          <div className="space-y-1.5">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Analysis Logs Console</span>
            <div className="bg-black/60 font-mono text-[10px] text-indigo-300 p-4 rounded-xl max-h-[160px] overflow-y-auto border border-white/5 space-y-1">
              {pipelineLogs.split("\n").map((line, idx) => line ? <p key={idx}>{line}</p> : null)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Failed state panel
  if (audit && audit.status === "failed") {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col justify-center items-center px-6">
        <div className="max-w-lg w-full bg-[#111827] border border-red-500/20 p-8 rounded-2xl text-center space-y-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold font-outfit text-white">Analysis Pipeline Failed</h2>
          <p className="text-gray-400 text-sm">The document processing pipeline crashed while parsing your uploaded exam answer sheet.</p>
          <div className="bg-black/40 text-left font-mono text-xs text-red-400 p-4 rounded-xl overflow-x-auto max-h-[120px]">
            {pipelineLogs}
          </div>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => router.push("/dashboard")}
              className="glass-card hover:bg-white/5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activePageObj = pages.find(p => p.page_number === activePageNum);
  const activeAnswer = answers.find(a => a.question_number === selectedQNumber);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col">
      {/* Workspace Header */}
      <header className="w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => router.push("/dashboard")} 
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          {audit && (
            <div>
              <h1 className="text-lg font-bold text-white font-outfit">{audit.subject_code} — {audit.subject_name}</h1>
              <p className="text-xs text-gray-400">Reg No: {audit.register_number || "N/A"} | {audit.university || "Anna University"}</p>
            </div>
          )}
        </div>

        {/* Totals Bar */}
        {audit && (
          <div className="flex flex-wrap items-center gap-4 bg-black/30 p-2.5 rounded-xl border border-white/5">
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-gray-500 font-medium">Calculated Cover:</span>
              <span className="font-bold text-indigo-400 text-sm">{audit.calculated_total} marks</span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-gray-500 font-medium">Recorded cover total:</span>
              <span className="font-bold text-amber-400 text-sm">{audit.recorded_total} marks</span>
            </div>
            
            {audit.calculated_total !== audit.recorded_total ? (
              <span className="text-[10px] bg-red-950/40 border border-red-500/20 text-red-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center">
                <AlertTriangle className="h-3 w-3 mr-1 shrink-0" /> Mismatch Detected
              </span>
            ) : (
              <span className="text-[10px] bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center">
                <CheckCircle className="h-3 w-3 mr-1 shrink-0" /> Totals Match
              </span>
            )}
          </div>
        )}
      </header>

      {/* Workspace Area: Side-by-Side */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* LEFT COLUMN: EVIDENCE IMAGE CANVAS */}
        <div className="flex-1 bg-[#070b13] flex flex-col min-h-[400px] lg:min-h-0 border-r border-white/5">
          {/* Controls */}
          <div className="bg-[#111827]/40 px-6 py-3 border-b border-white/5 flex justify-between items-center text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-gray-400 font-medium">Original Exam Page:</span>
              <div className="flex items-center bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 space-x-3">
                <button onClick={handlePrevPage} disabled={activePageNum <= 1} className="text-gray-500 hover:text-white disabled:opacity-30">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-bold text-white font-mono">Page {activePageNum} of {pages.length}</span>
                <button onClick={handleNextPage} disabled={activePageNum >= pages.length} className="text-gray-500 hover:text-white disabled:opacity-30">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button 
                onClick={handleRotatePage} 
                disabled={rotating}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 transition"
                title="Rotate 90° Right"
              >
                {rotating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCw className="h-3.5 w-3.5" />}
              </button>
              <div className="h-4 w-px bg-white/10" />
              <button onClick={() => setZoom(prev => Math.max(50, prev - 10))} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 transition">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono text-gray-400">{zoom}%</span>
              <button onClick={() => setZoom(prev => Math.min(200, prev + 10))} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 transition">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 overflow-auto p-8 flex items-center justify-center relative select-none">
            {activePageObj ? (
              <img 
                src={api.getFileUrl(id, `page_${activePageNum}.png`)}
                alt={`Exam Script Page ${activePageNum}`}
                className="max-h-[70vh] w-auto border border-white/10 shadow-2xl rounded-lg origin-center transition-all duration-300"
                style={{ 
                  transform: `rotate(${activePageObj.rotation_angle}deg) scale(${zoom / 100})`
                }}
              />
            ) : (
              <div className="text-center text-gray-500 flex flex-col items-center">
                <FileText className="h-10 w-10 mb-2" />
                <span>Page image not available.</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: DISCREPANCIES & QUESTIONS */}
        <div className="w-full lg:w-[480px] bg-[#0b0f19] flex flex-col max-h-[90vh] lg:max-h-none overflow-y-auto">
          {/* Tabs */}
          <div className="flex border-b border-white/5">
            <button 
              onClick={() => setActiveTab("findings")}
              className={`flex-1 py-4 text-sm font-bold tracking-wide uppercase border-b-2 text-center transition ${activeTab === "findings" ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"}`}
            >
              Audit Findings ({discrepancies.length})
            </button>
            <button 
              onClick={() => setActiveTab("questions")}
              className={`flex-1 py-4 text-sm font-bold tracking-wide uppercase border-b-2 text-center transition ${activeTab === "questions" ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"}`}
            >
              Verify OCR & Marks
            </button>
          </div>

          {/* Active Tab Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            
            {/* FINDINGS TAB */}
            {activeTab === "findings" && (
              <div className="space-y-5">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-white text-md">Detected Valuation Issues</h3>
                  <button 
                    onClick={handleRecalculate}
                    disabled={recalculating}
                    className="text-xs bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-lg flex items-center transition"
                  >
                    {recalculating ? <Loader2 className="h-3 w-3 animate-spin mr-1 text-indigo-400" /> : <Calculator className="h-3 w-3 mr-1" />}
                    Recalculate
                  </button>
                </div>

                {discrepancies.length === 0 ? (
                  <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5">
                    <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                    <h4 className="font-bold text-white">No Discrepancies Found</h4>
                    <p className="text-gray-500 text-xs mt-1">The Cover page total matches the page-by-page answers. All questions are graded.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {discrepancies.map((disc) => {
                      const sevBorder = disc.severity === "high" ? "border-l-4 border-l-red-500" : "border-l-4 border-l-amber-500";
                      const sevBadge = disc.severity === "high" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20";
                      
                      return (
                        <div 
                          key={disc.id} 
                          className={`glass-panel p-5 rounded-xl ${sevBorder} space-y-3 transition`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-white tracking-wide leading-snug">{disc.title}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${sevBadge}`}>
                              {disc.severity.toUpperCase()}
                            </span>
                          </div>
                          
                          <p className="text-xs text-gray-400 leading-relaxed">{disc.description}</p>
                          
                          {disc.calculated_value && (
                            <div className="flex items-center space-x-4 text-xs font-mono bg-black/30 p-2 rounded-lg border border-white/5">
                              <div>
                                <span className="text-gray-500">Calculated:</span> <span className="text-emerald-400 font-bold">{disc.calculated_value}</span>
                              </div>
                              <div className="h-3.5 w-px bg-white/10" />
                              <div>
                                <span className="text-gray-500">Cover:</span> <span className="text-red-400 font-bold">{disc.recorded_value}</span>
                              </div>
                            </div>
                          )}

                          {disc.evidence.length > 0 && (
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] text-gray-500 font-bold uppercase">Evidence Scope</span>
                              <div className="flex gap-1.5">
                                {disc.evidence.map((ev) => (
                                  <button 
                                    key={ev.id}
                                    onClick={() => handleViewEvidence(ev.page_number)}
                                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition ${activePageNum === ev.page_number ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/10" : "bg-white/5 text-gray-400 border-white/5 hover:bg-white/10"}`}
                                  >
                                    Page {ev.page_number}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-4 flex flex-col gap-2">
                  <button 
                    onClick={() => router.push(`/audit/${id}/report`)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-xs font-semibold flex items-center justify-center transition shadow-lg shadow-indigo-600/15"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Interactive Web Report
                  </button>
                  <a 
                    href={api.getReportDownloadUrl(id)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full glass-card hover:bg-white/5 border border-white/10 text-gray-300 hover:text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center transition"
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Download PDF Report
                  </a>
                </div>
              </div>
            )}

            {/* QUESTIONS TAB: MANUAL OCR CORRECTOR */}
            {activeTab === "questions" && (
              <div className="space-y-6">
                
                {/* Active Q selection */}
                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Select Question to Edit / Verify</label>
                  <div className="relative">
                    <select 
                      value={selectedQNumber} 
                      onChange={(e) => handleSelectQuestion(e.target.value)}
                      className="w-full bg-[#111827] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none font-semibold"
                    >
                      {answers.map(a => (
                        <option key={a.id} value={a.question_number}>
                          Question {a.question_number} (Page(s): {a.pages})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {activeAnswer ? (
                  <div className="space-y-5">
                    
                    {/* Awarded Marks edit */}
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Awarded Marks</label>
                      <input 
                        type="number"
                        step="0.5"
                        value={editedMarks}
                        onChange={(e) => setEditedMarks(parseFloat(e.target.value) || 0)}
                        className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 w-full"
                      />
                      <span className="text-[10px] text-gray-500">Enter -1 if mark is missing/omitted by the examiner.</span>
                    </div>

                    {/* Extracted text edit */}
                    <div className="flex flex-col space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <label className="text-gray-500 font-bold uppercase tracking-wider">Extracted Answer Text</label>
                        <span className={`font-semibold ${activeAnswer.confidence > 0.85 ? "text-emerald-400" : "text-amber-400"}`}>
                          OCR Conf: {Math.round(activeAnswer.confidence * 100)}%
                        </span>
                      </div>
                      <textarea 
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        rows={8}
                        className="bg-black/40 border border-white/10 rounded-xl p-4 text-xs font-mono leading-relaxed text-gray-300 focus:outline-none focus:border-indigo-500 w-full"
                      />
                    </div>

                    {/* AI analysis section */}
                    {activeAnswer.ai_analysis && (
                      <div className="p-5 bg-indigo-950/20 border border-indigo-500/10 rounded-xl space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-indigo-400 font-bold uppercase tracking-wider flex items-center">
                            <Sparkles className="h-3.5 w-3.5 mr-1" /> AI valuation Review
                          </span>
                          <span className="font-semibold text-gray-300">
                            Est. Range: {activeAnswer.ai_analysis.estimated_score_min} - {activeAnswer.ai_analysis.estimated_score_max} marks
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed font-sans">
                          {activeAnswer.ai_analysis.reasoning_summary}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3">
                      <button 
                        onClick={handleSaveOCR}
                        disabled={savingOCR}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center transition shadow-lg shadow-indigo-600/10"
                      >
                        {savingOCR ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" /> : <Save className="h-3.5 w-3.5 mr-2" />}
                        Verify & Save OCR
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="p-8 text-center text-gray-600 text-xs">
                    No answer script mappings detected for editing.
                  </div>
                )}

              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
