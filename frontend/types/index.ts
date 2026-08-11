export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface AuditSummary {
  id: string;
  subject_code: string;
  subject_name: string;
  status: string;
  max_marks: number;
  recorded_total: number;
  calculated_total: number;
  issue_count_high: number;
  issue_count_medium: number;
  issue_count_low: number;
  ocr_confidence: number;
  created_at: string;
}

export interface ExamAudit {
  id: string;
  subject_code: string;
  subject_name: string;
  university?: string;
  college?: string;
  degree?: string;
  regulation?: string;
  semester?: string;
  exam_type?: string;
  exam_date?: string;
  register_number?: string;
  max_marks: number;
  pass_marks: number;
  status: string;
  pipeline_log: string;
  ocr_confidence: number;
  calculated_total: number;
  recorded_total: number;
  created_at: string;
}

export interface DocumentPage {
  id: string;
  document_id: string;
  page_number: number;
  image_url: string;
  rotation_angle: number;
  status: string;
}

export interface Question {
  id: string;
  question_number: string;
  max_marks: number;
  question_text: string;
  rubric_text?: string;
}

export interface AwardedMark {
  id: string;
  marks_value: number;
  source: string;
  confidence: number;
  is_verified: boolean;
}

export interface AIAnalysis {
  id: string;
  estimated_score_min: number;
  estimated_score_max: number;
  confidence: number;
  severity: string;
  reasoning_summary: string;
  review_required: boolean;
}

export interface Answer {
  id: string;
  question_number: string;
  extracted_text: string;
  confidence: number;
  is_verified: boolean;
  pages: string;
  marks?: AwardedMark;
  ai_analysis?: AIAnalysis;
}

export interface EvidenceItem {
  id: string;
  page_number: number;
  image_url?: string;
}

export interface Discrepancy {
  id: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  calculated_value?: string;
  recorded_value?: string;
  resolved: boolean;
  evidence: EvidenceItem[];
}

export interface PipelineStatus {
  status: string;
  progress_percentage: number;
  current_step: string;
  logs: string;
}
