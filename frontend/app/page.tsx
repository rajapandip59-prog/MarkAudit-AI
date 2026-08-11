"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { 
  ShieldCheck, 
  UploadCloud, 
  Calculator, 
  AlertTriangle, 
  FileText, 
  CheckCircle, 
  Eye, 
  Lock,
  ArrowRight,
  Loader2
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [error, setError] = useState("");

  const handleTryDemo = async () => {
    setLoadingDemo(true);
    setError("");
    try {
      // Seed demo audit
      const demoAudit = await api.seedDemoAudit();
      router.push(`/audit/${demoAudit.id}`);
    } catch (err: unknown) {
      console.error(err);
      setError("Failed to create demo audit. Please verify the backend is running.");
      setLoadingDemo(false);
    }
  };

  const handleStartAudit = () => {
    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0b0f19] text-[#f3f4f6]">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="h-8 w-8 text-indigo-500" />
          <span className="text-xl font-bold tracking-tight font-outfit text-white">
            ExamGuard <span className="text-indigo-400">AI</span>
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleStartAudit}
            className="text-sm hover:text-white transition text-gray-400 font-medium"
          >
            Dashboard
          </button>
          <button 
            onClick={handleStartAudit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-md shadow-indigo-600/10"
          >
            Start Audit
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Background gradient blur */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 tracking-wider uppercase mb-6">
          AI-Powered Academic Audit Engine
        </span>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-outfit max-w-4xl text-white leading-tight">
          Did your exam marks get <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            checked correctly?
          </span>
        </h1>
        
        <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-2xl leading-relaxed">
          Upload your question paper and scanned answer script. ExamGuard AI audits the valuation, verifies mathematical totals, detects possible omissions, and helps you organize evidence.
        </p>

        {error && (
          <div className="mt-4 p-3 bg-red-950/40 border border-red-500/20 text-red-300 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full justify-center px-4">
          <button 
            onClick={handleStartAudit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-4 rounded-xl flex items-center justify-center transition shadow-lg shadow-indigo-600/20 group"
          >
            Start Free Audit
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          
          <button 
            onClick={handleTryDemo}
            disabled={loadingDemo}
            className="glass-card hover:bg-white/5 border border-white/10 text-white font-semibold px-8 py-4 rounded-xl flex items-center justify-center transition"
          >
            {loadingDemo ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-indigo-400" />
                Loading Demo Audit...
              </>
            ) : (
              <>
                Try Demo Audit (No Upload Required)
              </>
            )}
          </button>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          *Your uploads remain private and are only accessible by you. No public access.
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 bg-black/20 border-y border-white/5 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-outfit text-white">What we audit on your script</h2>
            <p className="text-gray-400 mt-4">We check the structural and quantitative integrity of paper checking using deterministic algorithms combined with subject-aware AI models.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Mismatch */}
            <div className="glass-card p-6 rounded-2xl flex flex-col">
              <div className="h-12 w-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-5">
                <Calculator className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-white">Totaling Errors</h3>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                Deterministic calculation of all page-by-page margins and front-page columns to detect mathematical errors.
              </p>
            </div>

            {/* Missing Marks */}
            <div className="glass-card p-6 rounded-2xl flex flex-col">
              <div className="h-12 w-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mb-5">
                <AlertTriangle className="h-6 w-6 text-orange-500" />
              </div>
              <h3 className="text-lg font-semibold text-white">Omitted / Unmarked Pages</h3>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                Flags sections where handwritten answer contents are present, but no awarded marks exist in margins or columns.
              </p>
            </div>

            {/* Answered but Zero */}
            <div className="glass-card p-6 rounded-2xl flex flex-col">
              <div className="h-12 w-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mb-5">
                <FileText className="h-6 w-6 text-yellow-500" />
              </div>
              <h3 className="text-lg font-semibold text-white">Answered-but-Zero</h3>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                Identifies questions that contain extensive diagrams, equations, or writing but were awarded 0 marks.
              </p>
            </div>

            {/* AI Quality check */}
            <div className="glass-card p-6 rounded-2xl flex flex-col">
              <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5">
                <ShieldCheck className="h-6 w-6 text-indigo-500" />
              </div>
              <h3 className="text-lg font-semibold text-white">Potential Undervaluation</h3>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                Compares answer text keywords against marking rubrics to highlight items with significant undervaluation gaps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold font-outfit text-white">How it works</h2>
          <p className="text-gray-400 mt-4">ExamGuard AI processes documents sequentially through a multi-stage audit pipeline.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="glass-card p-8 rounded-2xl relative">
            <span className="absolute top-4 right-4 text-3xl font-black text-white/5 select-none">01</span>
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <UploadCloud className="h-5 w-5 text-indigo-400" />
            </div>
            <h4 className="text-lg font-semibold text-white">Upload Documents</h4>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              Upload the Question Paper and Answer Script photocopy (PDF or images). Pre-process and rotate pages if scanned upside down.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl relative">
            <span className="absolute top-4 right-4 text-3xl font-black text-white/5 select-none">02</span>
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <Eye className="h-5 w-5 text-indigo-400" />
            </div>
            <h4 className="text-lg font-semibold text-white">Review & Verify OCR</h4>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              Since handwritten OCR is imperfect, verify recognized answers and margins marks side-by-side with original script pictures.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl relative">
            <span className="absolute top-4 right-4 text-3xl font-black text-white/5 select-none">03</span>
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <CheckCircle className="h-5 w-5 text-indigo-400" />
            </div>
            <h4 className="text-lg font-semibold text-white">Export Audit Evidence</h4>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              Generate a structured PDF Audit Report with detailed question-wise breakdowns, severity issues, and disclaimers for revaluation requests.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy First */}
      <section className="py-16 bg-[#111827]/40 border-t border-white/5 px-6 md:px-12">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
            <Lock className="h-7 w-7 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-bold font-outfit text-white">Privacy is our highest priority</h2>
          <p className="text-gray-400 mt-4 leading-relaxed max-w-2xl">
            Answer scripts contain sensitive student identities like Register Numbers and photos. ExamGuard AI guarantees full privacy: Uploaded pages are securely stored under row-level user authorization. We never share your papers or details with other students or third parties. Delete options allow permanent purging of your account and documents.
          </p>
        </div>
      </section>

      {/* Core Disclaimer */}
      <section className="py-10 bg-yellow-950/20 border-y border-yellow-500/10 px-6 md:px-12">
        <div className="max-w-5xl mx-auto flex items-start space-x-4">
          <AlertTriangle className="h-6 w-6 text-yellow-500 shrink-0 mt-1" />
          <div>
            <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-wider">Aesthetic & Safety Mandate</h3>
            <p className="text-xs text-gray-400 mt-2 leading-relaxed">
              ExamGuard AI operates as an academic verification helper. It is not an official university grading authority and does not make accusations of bias or malicious intent against university examiners. The AI analysis estimates score variance to help you determine if a formal revaluation request is worth the fee. All generated reports must be independently audited.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 bg-[#070b13] px-6 md:px-12 text-center text-sm text-gray-500 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-indigo-500" />
            <span className="font-semibold text-white">ExamGuard AI</span>
          </div>
          <div>
            © {new Date().getFullYear()} ExamGuard AI. Designed for university semester script auditing.
          </div>
        </div>
      </footer>
    </div>
  );
}
