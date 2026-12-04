# Architecture

This is the system we build from 11 December 2026. The Round 1 repository contains documentation and a static mockup only.

## Principles

1. **AI reads, rules decide, doctors treat.** The language model turns text into data and writes the summary. Our own code validates every number and makes every medical judgement. A doctor makes every treatment decision.
2. **The patient controls access.** Reports are private until the patient shares a one-time code.
3. **Works on any phone.** SMS and a printed QR card cover people without a smartphone.
4. **Every claim traces to a source.** Each value and each summary line links back to the report page it came from.

## Components

| Component | Technology | Responsibility |
|---|---|---|
| Web app | Next.js (React, TypeScript) | Lab portal, patient app (Bangla first), doctor view, emergency QR view |
| AI service | Python, FastAPI | Runs the five-step pipeline below |
| Database | PostgreSQL | Patients, reports, results, consent codes, audit log |
| File storage | Object storage | Original PDFs and photos, private by default |
| OCR | Google Cloud Vision | Bangla and English printed text |
| Language model | Gemini API with JSON output | Extraction (step 3) and the Bangla summary (step 5) |
| Messaging | Bangladeshi bulk SMS gateway | Report alerts and login codes |

## The AI pipeline

```mermaid
flowchart LR
  A[Report PDF or photo] --> B[1 Capture<br/>image check]
  B -->|sharp| C[2 Read<br/>OCR]
  B -->|blurry| X[Ask for a new photo]
  C --> D[3 Structure<br/>LLM extraction]
  D --> V{Validator<br/>numbers match source?}
  V -->|no| R[Flag for lab review]
  V -->|yes| E[4 Judge<br/>rules engine]
  E --> F[5 Explain<br/>Bangla summary]
  F --> G[(Saved result)]
```

### 1. Capture
- Lab uploads arrive as PDFs. Patients can also add a phone photo of an old report.
- Our image check measures sharpness and page coverage. A blurry or cut-off photo is rejected with a clear message before any API is called.

### 2. Read
- PDFs with a text layer are read directly. Scans and photos go to OCR for Bangla and English.
- Page clean-up (rotation and contrast) runs before OCR.

### 3. Structure
- The language model returns a fixed JSON shape: test name, value, unit, reference range, report date, lab.
- **Our validator** rejects any value that does not appear in the OCR text, and any unit that does not fit the test. Rejected items go to the lab for a quick review instead of reaching the patient.
- Test names are matched to our **test dictionary**: common Bangladeshi lab tests, their local spellings and abbreviations, LOINC codes and units.

### 4. Judge (no AI)
- The **rules engine** compares each value with the range for the patient’s age and sex: normal, high, low or critical.
- Critical values (for example, very high blood sugar or potassium) trigger an “see a doctor today” message and an alert to the lab.
- **Repeat-test detection:** if the same test was done recently at any lab, within a window set per test, the patient and doctor are told before paying again.
- **Trends:** values for the same test across labs become one time series.

### 5. Explain
- The model writes a short summary in plain Bangla, using only the checked values and the rules engine’s flags.
- **Guardrails:** no diagnosis, no medicine names, no dosage. Output that breaks a rule is blocked and replaced by a safe template.
- A mapping from flags to specialties suggests which kind of doctor to see.
- A separate English summary is written for the doctor, with each line linked to its source report.

## Access and privacy

| Who | Sees | How |
|---|---|---|
| Patient | Everything in their record | Phone number and SMS login code |
| Lab | Reports it sent | Staff accounts |
| Doctor | The full timeline, read-only | A 6-digit code from the patient, valid once for 30 minutes |
| Anyone with the QR card | Blood group, allergies, current medicines, emergency contact | Scan; nothing else is visible |

- Every access is written to an audit log the patient can see.
- Original files stay in private storage. Links expire.
- Sample and test data only during the competition. No real patient data until consent forms and data handling are agreed with pilot labs.

## Main records

Patient · Lab · Report · Result · Consent code · Emergency card · Audit event

(The database design is written during the build phase, as the rulebook requires.)

## What the pilot needs to run

- One small server for the AI service and the web app’s free tier
- OCR and language-model calls at published prices: about ৳0.50 per report together
- SMS at about ৳0.33 per message
