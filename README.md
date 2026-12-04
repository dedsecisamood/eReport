<p align="center">
  <img src="mockup/assets/img/logo-mark-160.png" width="96" alt="eReport logo">
</p>

<h1 align="center">eReport</h1>

<p align="center"><b>Every lab report. One record. Explained in Bangla.</b></p>

<p align="center">
  <a href="https://dedsecisamood.github.io/eReport/"><b>Live prototype</b></a> ·
  <a href="https://www.youtube.com/watch?v=BH95jyHTRWw"><b>Pitch video</b></a> ·
  <a href="https://drive.google.com/file/d/18w86gP5N-qa97NHax5o_OqRtqRVQ91jf/view?usp=sharing"><b>Pitch deck</b></a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/build-plan.md">Final-round build plan</a> ·
  <a href="docs/sdg-impact.md">SDG impact</a>
</p>

<p align="center">
  Aethermind 2026 National Innovation Challenge · Medical and Healthcare · UN SDG Target 3.8
</p>

---

eReport takes each lab report straight from the lab, reads it with AI and explains it to the patient in plain Bangla. Every report from every lab lands in one record that the patient controls. A doctor sees the whole history only when the patient shares a one-time code. People without a smartphone get a free QR card and SMS alerts.

> **Preliminary round status:** this repository holds only the frontend prototype and documentation, as the Aethermind rules require. There is no backend, database, integration or AI code here. That work starts in the final round, from **11 December 2026 at 12:00 PM**.

![The eReport prototype: lab portal, patient app and doctor view](docs/images/overview.png)

## Team doTs

University of Global Village, Barishal

| Member | Role |
|---|---|
| Abdullah Al Siam | Team Lead · Business and Strategy |
| Niaz Ahmed Tamal | Technology |
| Hasan Mahmud Nirob | Operations and Partnerships |

## The problem

In Bangladesh, a patient’s medical history is a bag of paper.

- Every lab prints its own report. Nothing connects them, so reports get lost and tests get repeated.
- **79%** of health spending is paid out of pocket by patients (World Bank, 2023). A repeated test is money a family didn’t need to spend.
- Only **4.8%** of doctors use digital records, and **88%** say taking a patient’s history is a struggle (Hossain et al., *Applied System Innovation*, 2024, 104 doctors).
- There are **10,700+** private diagnostic centres (DGHS count via *The Daily Star*, 2022), and each one hands out its own paper.
- The government plans an e-Health Card for every citizen by 2028, but private labs still print paper. eReport brings their reports onto those rails.

## What eReport does

| Step | Who | What happens |
|---|---|---|
| 1 | **Lab** | Staff upload the report PDF on a web page. No new hardware, no change to the lab’s software. |
| 2 | **AI** | eReport reads the report, checks every number, flags what is out of range and writes a plain-Bangla summary. |
| 3 | **Patient** | An SMS arrives. The app shows every value, the trend across labs and a warning when a test is being repeated. |
| 4 | **Doctor** | The patient shares a one-time code. The doctor sees every report from every lab on one timeline. |
| 5 | **Emergency** | A free QR card. A scan shows only blood group, allergies and current medicines. |

Try it: [lab portal](mockup/lab.html) → [patient app](mockup/patient.html) → [doctor view](mockup/doctor.html) → [emergency card](mockup/emergency.html).

## How the AI works

**AI reads. Rules decide. Doctors treat.** eReport is not a chat screen over a language model. The model only turns text into data and writes the summary; our own code checks it and makes every medical judgement.

| # | Step | What it does | Built by us |
|---|---|---|---|
| 1 | Capture | Rejects blurry or cut-off photos before anything runs | Image-quality check |
| 2 | Read | Pulls Bangla and English text from any lab’s format | Page clean-up before OCR |
| 3 | Structure | Turns text into test, value, unit and range | **Validator:** every number must appear in the source text, or it is rejected |
| 4 | Judge | Flags high, low and critical values; finds repeat tests across labs | **Rules engine** and **test dictionary** (common Bangladeshi lab tests, mapped to LOINC codes, with age and sex ranges) |
| 5 | Explain | Writes a plain-Bangla summary and suggests which specialist to see | **Guardrails:** written only from checked data; never diagnoses, never names a medicine |

**Demo Day target:** 95% of values read correctly on a test set of 200 sample reports in real lab formats.

## System architecture

```mermaid
flowchart LR
  LAB[Lab portal] -->|PDF or photo| WEB[Next.js web app]
  PHOTO[Patient photo upload] --> WEB
  WEB -->|report file| AI[FastAPI AI service]
  subgraph PIPE[AI pipeline]
    direction LR
    C[1 Image check<br/>our code] --> O[2 OCR<br/>Cloud Vision] --> S[3 Structure<br/>Gemini + our validator] --> J[4 Rules engine<br/>our code] --> E[5 Bangla summary<br/>Gemini + our guardrails]
  end
  AI --> PIPE
  PIPE --> DB[(PostgreSQL)]
  DB --> WEB
  WEB --> SMS[SMS gateway] --> PH[Patient phone]
  WEB --> PAPP[Patient app<br/>Bangla]
  WEB --> DOC[Doctor view<br/>one-time code]
  WEB --> QR[Emergency QR view]
```

More detail: [docs/architecture.md](docs/architecture.md).

## Technology

| Layer | Technology | Why |
|---|---|---|
| Web app (patient, lab, doctor) | Next.js (React, TypeScript) | One codebase for all three views; works on cheap phones as a web app |
| AI service | Python, FastAPI | The pipeline, validator and rules engine in one small service |
| Database | PostgreSQL | Reports, results, consent codes and audit log |
| OCR | Google Cloud Vision | Reads Bangla and English printed text |
| Language model | Gemini API, structured JSON output | Extraction and the Bangla summary |
| Messaging | Local bulk SMS gateway | Delivery to any phone, no smartphone needed |
| Hosting | Vercel (web), a managed Python host (AI service) | Free or low-cost tiers for the pilot |

The Round 1 mockup in this repo is plain HTML, CSS and JavaScript, so it is static by design.

## Repository

```
eReport/
├── mockup/                 Round 1 static prototype (deployed to GitHub Pages)
│   ├── index.html          Overview and core flow
│   ├── lab.html            Lab portal: send a report
│   ├── patient.html        Patient app in Bangla
│   ├── doctor.html         Doctor view with a one-time code
│   ├── emergency.html      What a QR card scan shows
│   └── assets/             Styles, UI-only script, logo, sample QR
├── docs/
│   ├── architecture.md     Components, data flow, privacy
│   ├── build-plan.md       Final round, 11 to 20 December, day by day
│   └── sdg-impact.md       Target 3.8, indicators and how we measure them
├── .github/workflows/      GitHub Pages deployment for the mockup
└── LICENSE                 MIT
```

### Run the mockup

Open `mockup/index.html` in a browser, or serve the folder:

```bash
cd mockup
python3 -m http.server 8000
# then open http://localhost:8000
```

Sending a report, the patient app and the doctor’s code are simulated in the browser. Every name, lab and value is sample data.

## Business model

| Who | Pays | What they get |
|---|---|---|
| Labs and clinics | ৳3,000 a month, or ৳3 per report | Digital delivery, fewer reprints and fewer phone calls from patients |
| Hospitals | ৳10,000 – 25,000 a month by size | Staff accounts and a direct link to hospital software |
| Patients | Free | Premium at ৳99 a month from Month 10: family accounts, trends, reminders |

Reading and delivering one report costs about ৳0.82 (OCR, AI and SMS at published prices), so a ৳3 report keeps about a 73% margin before staff and servers. We start with three labs and a clinic in Barishal, then Dhaka, then every division.

## SDG impact

eReport targets **UN SDG Target 3.8**: universal health coverage, including financial risk protection. Indicator 3.8.2 counts people who spend a large share of their household budget on health. Every repeat test we prevent is money a family keeps. See [docs/sdg-impact.md](docs/sdg-impact.md) for indicators and pilot targets.

## AI and third-party tools (Rulebook Section 7.2)

We list every AI tool, outside API and open-source tool we used or plan to use.

**AI tools used in Round 1**
- **Claude (Anthropic)** helped write the mockup code (HTML, CSS, JavaScript), this documentation, the pitch deck, the video script, the motion graphics and the YouTube thumbnail of our video, and helped edit the video's audio. The team reviewed and edited all of it.
- **Video narration** is the real voice of Niaz Ahmed Tamal. It is not AI-generated or cloned. We used AI only to clean it up:
  - **DPDFNet** speech-enhancement model (run with sherpa-onnx) to remove background noise.
  - **NVIDIA Parakeet TDT 0.6B v2** and **OpenAI Whisper small.en** speech recognition (run with sherpa-onnx) to transcribe the recordings, check them against the script and time the captions.
- **Video music** is a simple ambient bed we generated in code (NumPy). No AI music tool and no outside samples.

**Planned outside APIs and services (build phase)**
- Google Cloud Vision API (OCR)
- Gemini API (structured extraction and Bangla summaries)
- A Bangladeshi bulk SMS gateway

**Open-source tools**
- Next.js, React, FastAPI, PostgreSQL (build phase)
- [Inter](https://rsms.me/inter/) and [Noto Sans Bengali](https://fonts.google.com/noto/specimen/Noto+Sans+Bengali) fonts, SIL Open Font License 1.1, loaded from Google Fonts
- [python-qrcode](https://github.com/lincolnloop/python-qrcode), used once to draw the sample QR image
- Video production: [FFmpeg](https://ffmpeg.org) (audio cleanup, encoding), [Playwright](https://playwright.dev) with Chromium (renders the motion graphics), [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), [librosa](https://librosa.org), NumPy and SciPy

**Data:** all names, labs and results in this repo are fictional sample data written by the team. No real patient data is used.

## Safety and privacy principles

- The AI never diagnoses and never names a medicine. A doctor makes every treatment decision.
- Nobody sees a patient’s reports without a one-time code from the patient. Codes expire after 30 minutes.
- A QR scan shows only emergency facts: blood group, allergies and current medicines.
- Every summary line links back to the report it came from.

## Sources

- World Bank, World Development Indicators: out-of-pocket expenditure, Bangladesh, 2023
- Hossain et al., survey of 104 doctors on medical records in Bangladesh, *Applied System Innovation*, 2024
- DGHS facility count, reported by *The Daily Star*, 2022
- Health Economics Unit, MoHFW, household out-of-pocket spending study, reported by [Prothom Alo](https://en.prothomalo.com/bangladesh/gkzhhpnboc), 2026
- [Govt aims to provide e-health cards to all citizens by 2028](https://thereport.live/bangladesh/govt-aims-to-provide-e-health-cards-to-all-citizens-by-2028-health-minister/40417), The Report, June 2026

## License

[MIT](LICENSE) © 2026 Team doTs. We keep full ownership of eReport, as Section 7.1 of the rulebook allows.
