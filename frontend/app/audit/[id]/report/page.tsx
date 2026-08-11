"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ExamAudit, Answer, Discrepancy } from "@/types";
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle, 
  ShieldCheck, 
  Loader2, 
  BookOpen
} from "lucide-react";

export default function AuditReportPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [audit, setAudit] = useState<ExamAudit | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [discrepancies, setDiscrepancies] = useState<Discrepancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadReportData = async () => {
      try {
        const [auditData, , answersData, discrepanciesData] = await Promise.all([
          api.getAudit(id),
          api.getQuestions(id),
          api.getAnswers(id),
          api.getDiscrepancies(id)
        ]);

        if (isMounted) {
          setAudit(auditData);
          setAnswers(answersData);
          setDiscrepancies(discrepanciesData);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (isMounted) {
          console.error(err);
          setError("Failed to load audit report details. Verify backend connection.");
          setLoading(false);
        }
      }
    };

    loadReportData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col justify-center items-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
        <span className="text-sm font-medium text-gray-400">Compiling Interactive Audit Report...</span>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col justify-center items-center px-6">
        <div className="max-w-md w-full bg-[#111827] border border-red-500/20 p-8 rounded-2xl text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-white font-outfit">Report Loading Error</h2>
          <p className="text-gray-400 text-sm">{error || "Audit record not found."}</p>
          <button 
            onClick={() => router.push("/dashboard")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const highIssues = discrepancies.filter(d => d.severity === "high").length;
  const medIssues = discrepancies.filter(d => d.severity === "medium").length;
  const lowIssues = discrepancies.filter(d => d.severity === "low").length;
  const hasMismatch = audit.calculated_total !== audit.recorded_total;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center print:hidden">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => router.push(`/audit/${id}`)}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition flex items-center text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Workspace
          </button>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-sm font-bold text-white font-outfit">Audit Executive Summary</span>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={() => window.print()}
            className="glass-card hover:bg-white/5 px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold text-white flex items-center transition"
          >
            <Printer className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
            Print Web View
          </button>

          <a 
            href={api.getReportDownloadUrl(id)}
            target="_blank"
            rel="noreferrer"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center transition shadow-lg shadow-indigo-600/15"
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Download PDF Report
          </a>
        </div>
      </header>

      {/* Main Report Document Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
        
        {/* Banner Card */}
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden border border-white/10 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/10">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <ShieldCheck className="h-6 w-6 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">ExamGuard AI Official Audit Summary</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white font-outfit tracking-tight">
                {audit.subject_code} — {audit.subject_name}
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                {audit.university || "Anna University"} • {audit.degree || "B.E."} ({audit.semester || "Semester"})
              </p>
            </div>

            <div className="flex flex-col items-end">
              <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase border ${audit.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"}`}>
                Status: {audit.status.toUpperCase()}
              </span>
              <span className="text-xs text-gray-500 mt-2 font-mono">
                Audit Date: {new Date(audit.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Student & Exam Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 text-xs">
            <div>
              <span className="text-gray-500 font-medium uppercase tracking-wider">Register Number</span>
              <p className="text-white font-bold text-sm mt-1">{audit.register_number || "Not Specified"}</p>
            </div>
            <div>
              <span className="text-gray-500 font-medium uppercase tracking-wider">College / Campus</span>
              <p className="text-white font-bold text-sm mt-1">{audit.college || "N/A"}</p>
            </div>
            <div>
              <span className="text-gray-500 font-medium uppercase tracking-wider">Exam Type / Date</span>
              <p className="text-white font-bold text-sm mt-1">{audit.exam_type} ({audit.exam_date || "N/A"})</p>
            </div>
            <div>
              <span className="text-gray-500 font-medium uppercase tracking-wider">Max / Pass Marks</span>
              <p className="text-white font-bold text-sm mt-1">{audit.max_marks} / {audit.pass_marks}</p>
            </div>
          </div>
        </div>

        {/* Audit Metrics Dashboard Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Marks Check Card */}
          <div className={`glass-panel p-6 rounded-2xl border ${hasMismatch ? "border-l-4 border-l-red-500 border-red-500/20" : "border-l-4 border-l-emerald-500 border-emerald-500/20"}`}>
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Score Check</span>
            <div className="mt-3 flex justify-between items-baseline">
              <div>
                <span className="text-2xl font-extrabold text-white font-outfit">{audit.calculated_total}</span>
                <span className="text-xs text-gray-400 ml-1">calculated</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-amber-400">{audit.recorded_total}</span>
                <span className="text-[10px] text-gray-500 block">recorded cover</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center text-xs">
              {hasMismatch ? (
                <span className="text-red-400 font-semibold flex items-center">
                  <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Mismatch of {Math.abs(audit.calculated_total - audit.recorded_total).toFixed(1)} mark(s)
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold flex items-center">
                  <CheckCircle className="h-3.5 w-3.5 mr-1" /> Totals Perfectly Match
                </span>
              )}
            </div>
          </div>

          {/* High Severity Discrepancies */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">High Severity Issues</span>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-red-400 font-outfit">{highIssues}</span>
              <span className="text-xs text-gray-400">unmarked / total errors</span>
            </div>
            <p className="mt-3 pt-3 border-t border-white/5 text-[11px] text-gray-500">
              High confidence anomalies requiring immediate revaluation review.
            </p>
          </div>

          {/* Medium / Low Issues */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Valuation Gaps</span>
            <div className="mt-3 flex items-baseline space-x-3">
              <span className="text-3xl font-extrabold text-amber-400 font-outfit">{medIssues}</span>
              <span className="text-xs text-gray-400">Medium</span>
              <span className="text-xl font-bold text-gray-400 font-outfit">{lowIssues}</span>
              <span className="text-xs text-gray-500">Low</span>
            </div>
            <p className="mt-3 pt-3 border-t border-white/5 text-[11px] text-gray-500">
              Answered-but-zero or potential AI quality undervaluation warnings.
            </p>
          </div>

          {/* OCR Confidence */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">OCR Scan Quality</span>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-indigo-400 font-outfit">
                {Math.round(audit.ocr_confidence * 100)}%
              </span>
              <span className="text-xs text-emerald-400 font-semibold">Verified</span>
            </div>
            <p className="mt-3 pt-3 border-t border-white/5 text-[11px] text-gray-500">
              Handwriting & margin mark OCR confidence index.
            </p>
          </div>
        </div>

        {/* Question-by-Question Audit Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg text-white">Question-by-Question Valuation Breakdown</h3>
              <p className="text-xs text-gray-400 mt-0.5">Detailed table comparing awarded marks vs AI quality evaluation</p>
            </div>
            <span className="text-xs font-mono text-gray-400">{answers.length} Item(s) Checked</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                  <th className="px-6 py-4">Q.No</th>
                  <th className="px-6 py-4">Script Page(s)</th>
                  <th className="px-6 py-4">Awarded Mark</th>
                  <th className="px-6 py-4">AI Score Est.</th>
                  <th className="px-6 py-4">AI Confidence</th>
                  <th className="px-6 py-4 text-right">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {answers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500 text-xs">
                      No question answers mapped yet.
                    </td>
                  </tr>
                ) : (
                  answers.map((ans) => {
                    const awarded = ans.marks ? (ans.marks.marks_value < 0 ? "Missing (-1)" : `${ans.marks.marks_value.toFixed(1)} marks`) : "N/A";
                    const aiRange = ans.ai_analysis ? `${ans.ai_analysis.estimated_score_min.toFixed(1)} - ${ans.ai_analysis.estimated_score_max.toFixed(1)}` : "N/A";
                    const isRecheck = ans.ai_analysis?.review_required || (ans.marks && ans.marks.marks_value === 0);

                    return (
                      <tr key={ans.id} className="hover:bg-white/5 transition">
                        <td className="px-6 py-4 font-bold text-white">{ans.question_number}</td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-300">Page {ans.pages || "-"}</td>
                        <td className="px-6 py-4">
                          <span className={`font-semibold ${ans.marks && ans.marks.marks_value === 0 ? "text-red-400" : "text-emerald-400"}`}>
                            {awarded}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-indigo-300 text-xs">{aiRange}</td>
                        <td className="px-6 py-4 text-xs text-gray-400">
                          {ans.ai_analysis ? `${Math.round(ans.ai_analysis.confidence * 100)}%` : "N/A"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {isRecheck ? (
                            <span className="px-2.5 py-1 rounded text-xs font-bold bg-amber-950/60 text-amber-400 border border-amber-500/20">
                              RE-CHECK
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded text-xs font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-500/20">
                              Verified
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Discrepancy Findings Section */}
        <div className="glass-panel p-8 rounded-2xl space-y-6 border border-white/10">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-bold text-lg text-white flex items-center">
              <AlertTriangle className="h-5 w-5 text-indigo-400 mr-2" />
              Detailed Discrepancies & Evidence Findings ({discrepancies.length})
            </h3>
          </div>

          {discrepancies.length === 0 ? (
            <div className="p-8 text-center bg-white/5 rounded-xl text-gray-400 text-xs">
              No significant discrepancies found. All registered marks match page evaluations.
            </div>
          ) : (
            <div className="space-y-4">
              {discrepancies.map((disc, idx) => {
                const sevColor = disc.severity === "high" ? "border-l-4 border-l-red-500" : "border-l-4 border-l-amber-500";
                
                return (
                  <div key={disc.id} className={`p-5 bg-white/5 border border-white/10 rounded-xl ${sevColor} space-y-3`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Finding #{idx + 1}</span>
                        <h4 className="font-bold text-white text-base mt-0.5">{disc.title}</h4>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${disc.severity === "high" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}>
                        {disc.severity} Severity
                      </span>
                    </div>

                    <p className="text-xs text-gray-300 leading-relaxed">{disc.description}</p>

                    {(disc.calculated_value || disc.recorded_value) && (
                      <div className="flex items-center space-x-6 text-xs font-mono bg-black/40 p-2.5 rounded-lg border border-white/5">
                        <div>
                          <span className="text-gray-500">Calculated Value:</span> <span className="text-emerald-400 font-bold">{disc.calculated_value}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Recorded Cover Value:</span> <span className="text-red-400 font-bold">{disc.recorded_value}</span>
                        </div>
                      </div>
                    )}

                    {disc.evidence.length > 0 && (
                      <div className="flex items-center space-x-2 text-xs pt-1">
                        <span className="text-gray-500 font-medium">Evidence Pages:</span>
                        <div className="flex gap-1.5">
                          {disc.evidence.map(ev => (
                            <span key={ev.id} className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded font-mono text-[11px]">
                              Page {ev.page_number}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Legal Disclaimer Box */}
        <div className="p-6 bg-yellow-950/20 border border-yellow-500/10 rounded-2xl space-y-2 text-xs text-gray-400">
          <h4 className="font-bold text-yellow-500 uppercase tracking-wider flex items-center">
            <BookOpen className="h-4 w-4 mr-1.5" /> Academic Audit Disclaimer
          </h4>
          <p className="leading-relaxed">
            This report is an AI-assisted academic audit compiled by ExamGuard AI. It is designed solely as a student helper tool to assist in organizing evidence for formal academic reviews. It does not make accusations of examiner misconduct or guarantee revaluation outcome. The final grading authority resides exclusively with the university.
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex justify-between items-center pt-4 print:hidden">
          <button 
            onClick={() => router.push(`/audit/${id}`)}
            className="glass-card hover:bg-white/5 text-sm font-semibold text-white px-6 py-3 rounded-xl transition flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Workspace
          </button>

          <a 
            href={api.getReportDownloadUrl(id)}
            target="_blank"
            rel="noreferrer"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-indigo-600/20 flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF Report
          </a>
        </div>

      </main>
    </div>
  );
}
