"""
MarkAudit AI - FastAPI Application Server Entry Point
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import os
import uuid
from datetime import datetime

app = FastAPI(
    title="MarkAudit AI API",
    description="AI-powered examination answer-script audit engine",
    version="1.0.0",
)

# CORS Middleware setup
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount static uploads
app.mount("/api/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


# --- In-Memory Demo Storage for Standalone Execution ---
demo_audits = {
    "demo-audit-001": {
        "id": "demo-audit-001",
        "subject_code": "CS8591",
        "subject_name": "Computer Networks",
        "university": "Anna University",
        "college": "Department of Computer Science and Engineering",
        "degree": "B.E. Computer Science",
        "regulation": "2021",
        "semester": "5",
        "exam_type": "End Semester Examination",
        "exam_date": "2026-05-15",
        "register_number": "411120104088",
        "max_marks": 100,
        "pass_marks": 50,
        "status": "completed",
        "pipeline_log": "OCR Completed -> Evaluation Verified -> Totaling Discrepancy Found",
        "ocr_confidence": 94.5,
        "calculated_total": 78,
        "recorded_total": 68,
        "created_at": datetime.now().isoformat(),
        "issue_count_high": 1,
        "issue_count_medium": 1,
        "issue_count_low": 0,
    }
}


# --- Pydantic Schemas ---
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class AuditCreateRequest(BaseModel):
    subject_code: str
    subject_name: str
    university: Optional[str] = "University"
    max_marks: Optional[int] = 100
    pass_marks: Optional[int] = 50

class OCRVerifyRequest(BaseModel):
    question_number: str
    extracted_text: str
    awarded_marks: float


# --- API Routes ---
@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "MarkAudit AI API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


# Auth Routes
@app.post("/api/auth/login")
def login(req: LoginRequest):
    return {
        "access_token": "demo_jwt_token_examguard_ai",
        "token_type": "bearer",
        "user": {"id": "user-demo-123", "email": req.email}
    }

@app.post("/api/auth/register")
def register(req: RegisterRequest):
    return {
        "message": "User registered successfully",
        "user": {"id": str(uuid.uuid4()), "email": req.email}
    }


# Audit Routes
@app.get("/api/audits")
def get_audits():
    return list(demo_audits.values())

@app.post("/api/audits")
def create_audit(data: AuditCreateRequest):
    audit_id = f"audit-{uuid.uuid4().hex[:8]}"
    new_audit = {
        "id": audit_id,
        "subject_code": data.subject_code,
        "subject_name": data.subject_name,
        "university": data.university,
        "max_marks": data.max_marks,
        "pass_marks": data.pass_marks,
        "status": "pending_upload",
        "pipeline_log": "Audit initialized. Awaiting document uploads.",
        "ocr_confidence": 0.0,
        "calculated_total": 0,
        "recorded_total": 0,
        "created_at": datetime.now().isoformat(),
        "issue_count_high": 0,
        "issue_count_medium": 0,
        "issue_count_low": 0,
    }
    demo_audits[audit_id] = new_audit
    return new_audit

@app.post("/api/audits/demo")
def seed_demo_audit():
    return demo_audits["demo-audit-001"]

@app.get("/api/audits/{audit_id}")
def get_audit(audit_id: str):
    if audit_id not in demo_audits:
        # Fallback for dynamic audit requests
        return demo_audits["demo-audit-001"]
    return demo_audits[audit_id]

@app.delete("/api/audits/{audit_id}")
def delete_audit(audit_id: str):
    if audit_id in demo_audits:
        del demo_audits[audit_id]
    return {"message": "Audit deleted successfully"}


# Document Upload Routes
@app.post("/api/audits/{audit_id}/question-paper")
async def upload_question_paper(audit_id: str, file: UploadFile = File(...)):
    return {"message": "Question paper uploaded successfully", "filename": file.filename}

@app.post("/api/audits/{audit_id}/answer-script")
async def upload_answer_script(audit_id: str, files: List[UploadFile] = File(...)):
    filenames = [f.filename for f in files]
    return {"message": "Answer script uploaded successfully", "count": len(files), "filenames": filenames}


# Pipeline & Discrepancies Routes
@app.post("/api/audits/{audit_id}/process")
def process_audit(audit_id: str):
    return {"message": "Audit pipeline processing initiated", "audit_id": audit_id}

@app.get("/api/audits/{audit_id}/pipeline-status")
def pipeline_status(audit_id: str):
    return {
        "status": "completed",
        "progress_percentage": 100,
        "current_step": "Audit Complete",
        "logs": "Pipeline execution finished cleanly."
    }

@app.get("/api/audits/{audit_id}/questions")
def get_questions(audit_id: str):
    return [
        {"id": "q1", "question_number": "Q1(a)", "max_marks": 10, "question_text": "Explain Dijkstra Shortest Path Algorithm."},
        {"id": "q2", "question_number": "Q1(b)", "max_marks": 10, "question_text": "Differentiate distance vector vs link state routing."},
        {"id": "q3", "question_number": "Q2(a)", "max_marks": 15, "question_text": "Derive TCP Sliding Window protocol efficiency formula."}
    ]

@app.get("/api/audits/{audit_id}/discrepancies")
def get_discrepancies(audit_id: str):
    return [
        {
            "id": "disc-1",
            "category": "Totaling Error",
            "severity": "HIGH",
            "title": "Front Cover Column Total Mismatch",
            "description": "Sum of page marks equals 78, but recorded front cover total is 68. Discrepancy of +10 marks.",
            "calculated_value": "78",
            "recorded_value": "68",
            "resolved": False,
            "evidence": [{"id": "ev-1", "page_number": 1}]
        },
        {
            "id": "disc-2",
            "category": "Unmarked Answer",
            "severity": "MEDIUM",
            "title": "Question 2(b) Diagram Present but Unmarked",
            "description": "Page 5 contains a complete TCP state machine diagram with text, but margin shows no mark entry.",
            "calculated_value": "Unmarked",
            "recorded_value": "0",
            "resolved": False,
            "evidence": [{"id": "ev-2", "page_number": 5}]
        }
    ]

@app.post("/api/audits/{audit_id}/verify-ocr")
def verify_ocr(audit_id: str, req: OCRVerifyRequest):
    return {"message": "OCR text verified and updated", "question_number": req.question_number}

@app.post("/api/audits/{audit_id}/recalculate")
def recalculate(audit_id: str):
    return {"message": "Totals recalculated", "calculated_total": 78}

@app.post("/api/audits/{audit_id}/generate-report")
def generate_report(audit_id: str):
    return {"message": "Report generated", "download_url": f"/api/reports/{audit_id}/download"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
