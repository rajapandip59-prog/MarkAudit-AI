"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { AuditSummary } from "@/types";
import { 
  Plus, 
  FileText, 
  Trash2, 
  ArrowUpRight, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Loader2,
  FileSpreadsheet,
  AlertTriangle,
  RotateCw,
  LogOut,
  Sparkles
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  const [audits, setAudits] = useState<AuditSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAudits = async () => {
    try {
      const data = await api.getAudits();
      setAudits(data);
    } catch (err: unknown) {
      console.error(err);
      setError("Unable to connect to the backend. Please ensure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    api.getAudits()
      .then((data) => {
        if (isMounted) {
          setAudits(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error(err);
          setError("Unable to connect to the backend. Please ensure the backend server is running.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateNew = () => {
    router.push("/audit/new");
  };

  const handleTryDemo = async () => {
    setActionLoading(true);
    try {
      const res = await api.seedDemoAudit();
      router.push(`/audit/${res.id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to generate demo audit. Please try again.");
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this audit and all uploaded script documents permanently?")) {
      return;
    }
    try {
      await api.deleteAudit(id);
      setAudits(audits.filter(a => a.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete audit.");
    }
  };

  const handleLogout = () => {
    api.logout();
    router.push("/");
  };

  // Compute stats
  const totalAudits = audits.length;
  const completedAudits = audits.filter(a => a.status === "completed").length;
  const totalIssues = audits.reduce((sum, a) => sum + a.issue_count_high + a.issue_count_medium + a.issue_count_low, 0);
  const highConfidenceIssues = audits.reduce((sum, a) => sum + a.issue_count_high, 0);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => router.push("/")}>
          <FileSpreadsheet className="h-7 w-7 text-indigo-500" />
          <span className="text-xl font-bold tracking-tight font-outfit text-white">
            ExamGuard <span className="text-indigo-400">AI</span>
          </span>
        </div>
        <div className="flex items-center space-x-6">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-xs text-gray-500 font-medium">Logged in as</span>
            <span className="text-sm font-semibold text-gray-300">student@examguard.ai</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-1 text-sm text-gray-400 hover:text-white transition"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight font-outfit text-white">Student Academic Dashboard</h1>
            <p className="text-gray-400 mt-1">Audit semester answer scripts, track discrepancies, and compile revaluation evidence.</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={handleTryDemo}
              disabled={actionLoading}
              className="glass-card hover:bg-white/5 border border-white/10 px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center transition"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2 text-indigo-400" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2 text-indigo-400" />
                  Try Demo Audit
                </>
              )}
            </button>
            <button 
              onClick={handleCreateNew}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center transition shadow-lg shadow-indigo-600/10"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Exam Audit
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-300 rounded-xl mb-8 flex items-center">
            <AlertCircle className="h-5 w-5 mr-3 shrink-0 text-red-500" />
            <div>
              <span className="font-semibold">Connection Alert:</span> {error}
            </div>
            <button onClick={fetchAudits} className="ml-auto text-sm bg-white/5 hover:bg-white/10 px-3 py-1 rounded-md transition flex items-center">
              <RotateCw className="h-3.5 w-3.5 mr-1" /> Retry
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Stat 1 */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Checked Exams</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-extrabold text-white font-outfit">{totalAudits}</span>
              <span className="text-xs text-emerald-400 font-semibold">({completedAudits} Done)</span>
            </div>
          </div>
          {/* Stat 2 */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Discrepancies</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-extrabold text-white font-outfit">{totalIssues}</span>
              <span className="text-xs text-gray-400">potential mismatches</span>
            </div>
          </div>
          {/* Stat 3 */}
          <div className="glass-panel p-6 rounded-2xl border-l-2 border-l-red-500">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">High Confidence Issues</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-extrabold text-red-400 font-outfit">{highConfidenceIssues}</span>
              <span className="text-xs text-gray-400">verify immediately</span>
            </div>
          </div>
          {/* Stat 4 */}
          <div className="glass-panel p-6 rounded-2xl">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Verification Scope</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-extrabold text-indigo-400 font-outfit">100%</span>
              <span className="text-xs text-gray-400">human correction loop</span>
            </div>
          </div>
        </div>

        {/* Audits List Section */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
            <h3 className="font-bold text-lg text-white">Your Audited Answer Scripts</h3>
            <button onClick={fetchAudits} className="text-gray-400 hover:text-white transition">
              <RotateCw className="h-4 w-4" />
            </button>
          </div>

          {loading ? (
            <div className="p-20 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              <span className="text-sm text-gray-400 font-medium">Fetching audited exam scripts...</span>
            </div>
          ) : audits.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
              <FileText className="h-12 w-12 text-gray-600 mb-4" />
              <h4 className="text-lg font-bold text-gray-300">No Audits Found</h4>
              <p className="text-gray-500 text-sm mt-2">You haven&apos;t uploaded or audited any examination papers yet. Upload your first exam script or try the pre-seeded demo audit below.</p>
              <div className="mt-6 flex gap-3">
                <button 
                  onClick={handleTryDemo}
                  className="glass-card hover:bg-white/5 px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold text-white transition"
                >
                  Load Demo Audit
                </button>
                <button 
                  onClick={handleCreateNew}
                  className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl text-xs font-semibold text-white transition"
                >
                  Create New Audit
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4">Total Checked</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Confidence</th>
                    <th className="px-6 py-4 text-center">Detected Issues</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {audits.map((audit) => {
                    const statusColors: Record<string, string> = {
                      pending: "bg-gray-500/10 text-gray-400 border-gray-500/20",
                      processing: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse",
                      completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                      failed: "bg-red-500/10 text-red-400 border-red-500/20",
                    };

                    const statusIcons: Record<string, React.ReactNode> = {
                      pending: <Clock className="h-3 w-3 mr-1" />,
                      processing: <Loader2 className="h-3 w-3 mr-1 animate-spin" />,
                      completed: <CheckCircle2 className="h-3 w-3 mr-1" />,
                      failed: <AlertTriangle className="h-3 w-3 mr-1" />,
                    };

                    const totalIssuesCount = audit.issue_count_high + audit.issue_count_medium + audit.issue_count_low;

                    return (
                      <tr 
                        key={audit.id}
                        onClick={() => router.push(`/audit/${audit.id}`)}
                        className="hover:bg-white/5 cursor-pointer transition"
                      >
                        {/* Subject */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-white tracking-wide">{audit.subject_code}</span>
                            <span className="text-xs text-gray-400 mt-0.5">{audit.subject_name}</span>
                          </div>
                        </td>
                        
                        {/* Total Checked */}
                        <td className="px-6 py-4">
                          {audit.status === "completed" ? (
                            <div className="flex items-center space-x-1.5">
                              <span className="font-semibold text-white">{audit.calculated_total}</span>
                              <span className="text-gray-500">/</span>
                              <span className="text-gray-400 text-xs">{audit.max_marks} max</span>
                              {audit.calculated_total !== audit.recorded_total && (
                                <span className="text-[10px] bg-red-950/40 text-red-400 px-1.5 py-0.5 border border-red-500/20 rounded font-semibold">
                                  mismatch ({audit.recorded_total} on cover)
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold border ${statusColors[audit.status] || "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
                            {statusIcons[audit.status] || null}
                            {audit.status.toUpperCase()}
                          </span>
                        </td>

                        {/* OCR Confidence */}
                        <td className="px-6 py-4">
                          {audit.status === "completed" ? (
                            <span className={`font-semibold ${audit.ocr_confidence > 0.85 ? "text-emerald-400" : "text-amber-400"}`}>
                              {Math.round(audit.ocr_confidence * 100)}%
                            </span>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>

                        {/* Issues counts */}
                        <td className="px-6 py-4 text-center">
                          {audit.status === "completed" ? (
                            totalIssuesCount > 0 ? (
                              <div className="flex justify-center items-center gap-1.5">
                                {audit.issue_count_high > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-500/20 font-bold text-xs">
                                    {audit.issue_count_high} High
                                  </span>
                                )}
                                {audit.issue_count_medium > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-500/20 font-bold text-xs">
                                    {audit.issue_count_medium} Med
                                  </span>
                                )}
                                {audit.issue_count_low > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700 font-bold text-xs">
                                    {audit.issue_count_low} Low
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-emerald-400 font-medium text-xs flex items-center justify-center">
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Checked & Clean
                              </span>
                            )
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end items-center space-x-2">
                            {audit.status === "completed" && (
                              <a 
                                href={api.getReportDownloadUrl(audit.id)}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-indigo-400 hover:text-indigo-300 hover:bg-white/5 rounded-lg transition"
                                title="Download PDF Report"
                              >
                                <Download className="h-4 w-4" />
                              </a>
                            )}
                            <button 
                              onClick={(e) => handleDelete(audit.id, e)}
                              className="p-2 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition"
                              title="Delete Audit"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <span className="p-2 text-gray-400 group-hover:text-white">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
