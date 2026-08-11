# MarkAudit AI

> **AI-Powered Examination Answer-Script Audit Engine**  
> *Automated Valuation Audit, OCR Handwriting Verification, Totaling Discrepancy Detection, and Revaluation Evidence Builder for Academic Examinations.*

---

## 📌 Project Overview

**MarkAudit AI** (also referenced as ExamGuard AI) is a specialized open-source academic audit platform designed to analyze evaluated university examination answer scripts. 

By combining document pre-processing, Optical Character Recognition (OCR), deterministic mathematical rule engines, and subject-aware Large Language Models (LLMs), MarkAudit AI detects potential valuation errors, calculation discrepancies, un-evaluated/missing marks, and undervaluation gaps before students apply for expensive university revaluations.

---

## 🚨 Problem Statement

Across university semester examinations, thousands of paper-checking errors occur annually due to high evaluator workloads:
1. **Totaling & Addition Errors**: Marks awarded in answer margins are correctly written but added incorrectly on the front page cover table.
2. **Omitted / Unmarked Answers**: Evaluators skip whole pages or questions containing valid diagrams/text without awarding or recording marks.
3. **Answered-but-Zero Penalties**: Answers containing accurate key terms, diagrams, or equations awarded 0 marks without evaluation feedback.
4. **Undervaluation Gaps**: Substantial evaluation variance between key answer rubric requirements and awarded marks.
5. **High Cost of Revaluation**: Students often pay non-refundable university revaluation fees without knowing if an actual checkable mistake exists.

MarkAudit AI solves this by giving students and academic institutions an objective, auditable breakdown of script evaluation integrity.

---

## ✨ Key Features

- 📄 **Multi-Format Document Ingestion**: Upload Question Papers and scanned Answer Script photocopies (PDF or multi-page image files).
- 🔄 **Interactive Page Pre-processing**: Rotate upside-down scans and re-order pages dynamically.
- 🔠 **OCR & Handwriting Extraction**: Automatically extracts question numbers, margin marks, handwritten answers, and table totals.
- 🧮 **Deterministic Addition Auditor**: Sums all margin marks across pages and flags cover page column total mismatches.
- 🔍 **Omission & Unmarked Page Detector**: Highlights pages containing handwritten content where 0 or no marks were recorded.
- 🤖 **AI Rubric Alignment & Scoring Variance**: Evaluates extracted student answers against marking schemes to highlight potential undervaluation.
- ✏️ **Human-in-the-Loop OCR Verification**: Allows side-by-side verification and manual correction of OCR-extracted text and marks.
- 📊 **Audit Report & Evidence Generator**: Export a formal, publication-ready PDF Audit Report with high-severity issue summaries and evidence logs.

---

## 🏗️ AI & OCR Architecture Pipeline

```
[ Upload PDF / Images ]
          │
          ▼
[ Document Pre-Processing ] ──── (Rotation, Binarization, Page Ordering)
          │
          ▼
[ OCR & Layout Analysis Engine ] ── (Tesseract OCR / EasyOCR / Vision Models)
          │
          ▼
┌───────────────────────────────────────────────────────────┐
│                 MarkAudit AI Multi-Stage Engine           │
├─────────────────────────────┬─────────────────────────────┤
│  A. Totaling & Math Audit   │  B. Omission Detection      │
│  - Sum margin marks         │  - Detect text/diagrams     │
│  - Compare with cover total │  - Flag missing marks       │
├─────────────────────────────┼─────────────────────────────┤
│  C. AI Rubric Alignment     │  D. Score Variance Model    │
│  - Match with marking scheme│  - Estimate score range     │
└─────────────────────────────┴─────────────────────────────┘
          │
          ▼
[ Human Verification & Correction Loop ]
          │
          ▼
[ Final Audit Report & PDF Evidence Export ]
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16 (React 19, TypeScript 5)
- **Styling**: Tailwind CSS v4, Vanilla CSS Design System, Glassmorphism UI
- **Icons**: Lucide React

### Backend
- **Framework**: Python 3.10+ / FastAPI
- **Server**: Uvicorn (ASGI)
- **Validation**: Pydantic v2 & Pydantic-Settings
- **Database & ORM**: SQLAlchemy / SQLite / PostgreSQL

### OCR & AI Processing
- **Document Processing**: PyMuPDF (fitz), pdf2image, Pillow
- **OCR Engine**: Tesseract OCR / EasyOCR
- **AI Models**: Google Gemini API / OpenAI API (Optional Multimodal Evaluation)
- **PDF Generation**: ReportLab / FPDF2

---

## 📂 Project Structure

```
MarkAudit AI/
├── .env.example                # Root environment variables template
├── .gitignore                  # Comprehensive git ignore file
├── README.md                   # Project documentation
│
├── backend/                    # FastAPI Backend Engine
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI entry point & API endpoints
│   │   ├── db/                 # Database models & sessions
│   │   ├── document/           # OCR & PDF processing modules
│   │   ├── models/             # ORM & ML pipeline models
│   │   └── schemas/            # Pydantic schemas
│   ├── uploads/                # Temporary script storage (.gitkeep)
│   └── requirements.txt        # Python backend dependencies
│
├── frontend/                   # Next.js Frontend Application
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── dashboard/          # Student dashboard
│   │   ├── audit/
│   │   │   ├── new/            # New audit wizard & uploader
│   │   │   └── [id]/           # Interactive audit workspace & verification
│   │   │       └── report/     # PDF audit report view
│   │   ├── globals.css         # Global Tailwind styles & dark mode tokens
│   │   └── layout.tsx          # Root application layout
│   ├── lib/
│   │   └── api.ts              # Strongly-typed API client
│   ├── types/
│   │   └── index.ts            # Shared TypeScript interface definitions
│   ├── .env.example            # Frontend environment variables template
│   ├── package.json            # Node.js dependencies & scripts
│   ├── tsconfig.json           # TypeScript configuration
│   └── Dockerfile              # Frontend container setup
│
└── workers/                    # Background async worker queue (Celery/Redis)
```

---

## ⚡ Installation & Setup

### Prerequisites
- **Node.js**: v18.0 or higher (`npm` v9+)
- **Python**: v3.10 or higher (`pip`)
- **Tesseract OCR** (Optional for local OCR): Install via system package manager:
  - **Linux**: `sudo apt-get install tesseract-ocr`
  - **macOS**: `brew install tesseract`
  - **Windows**: Download installer from Tesseract at UB Mannheim.

---

### 1. Repository Setup

```bash
# Clone the repository
git clone https://github.com/your-username/MarkAudit-AI.git
cd "MarkAudit AI"

# Setup environment variables
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

---

### 2. Backend Setup & Execution

```bash
# Navigate to backend directory
cd backend

# Create and activate Python virtual environment
python -m venv venv

# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
Backend server will start at `http://localhost:8000` (Swagger API documentation available at `http://localhost:8000/docs`).

---

### 3. Frontend Setup & Execution

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node modules
npm install

# Run Next.js development server
npm run dev
```
Frontend application will be accessible at `http://localhost:3000`.

---

### 4. Running Async Workers (Optional)

If running in production or distributed worker mode:
```bash
cd workers
# Start Celery worker queue
celery -A tasks worker --loglevel=info
```

---

## 🧪 Testing & Linting

### Frontend Linting & Build Check
```bash
cd frontend
# Run ESLint checks
npm run lint

# Run Next.js production build check
npm run build
```

### Backend Syntax & Test Suite
```bash
cd backend
# Verify Python file compilation
python -m py_compile app/main.py

# Run backend unit tests (using pytest)
pytest
```

---

## ⚠️ Limitations

1. **Handwriting OCR Variability**: Extremely cursive or degraded handwritten scripts may require manual verification in the Human-in-the-Loop workspace interface.
2. **Examiner Handwriting**: Non-standard symbols, abbreviations, or illegible examiner marks may require manual mark input.
3. **Informal Revaluation**: MarkAudit AI provides diagnostic verification; official grade changes require formal university revaluation processes.

---

## 🔒 Privacy & Data Protection

- **No Data Harvesting**: Uploaded answer scripts contain sensitive personal data (e.g., student registration numbers and candidate photos). MarkAudit AI does not share or publish student documents.
- **Isolated Storage**: Local files are saved under isolated user directory paths.
- **Zero Credentials**: No API keys, passwords, or tokens are checked into the source repository.
- **Permanent Purge**: Users can delete their audits and associated document uploads at any time.

---

## 📜 Disclaimer

MarkAudit AI is an independent academic verification tool. It is not affiliated with, endorsed by, or an official representative of any university grading board or examination authority. The generated reports provide structured mathematical and diagnostic evidence to assist students in determining whether to submit a formal university revaluation request.

---

## ⚖️ License

This project is licensed under the [MIT License](LICENSE).
