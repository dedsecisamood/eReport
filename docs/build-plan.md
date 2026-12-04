# Final-round build plan · 11 to 20 December 2026

Backend, database, integration and AI code start at **12:00 PM on 11 December**, in the final round. Until then this repository holds only the frontend prototype and documentation.

**Rules we plan around**
- At least 80% of the project complete by 20 December. Our plan has the full flow working end to end by Day 9 (19 December).
- Commits on at least 8 of the 10 days. Everyone who writes code pushes from their own GitHub account.
- The repository stays public so judges can follow our progress.

## Who does what

| Member | Owns |
|---|---|
| Niaz Ahmed Tamal · Technology | AI service, pipeline, validator, rules engine, database |
| Abdullah Al Siam · Business and Strategy | Patient app screens and Bangla copy, the 200-report test set, scoring |
| Hasan Mahmud Nirob · Operations and Partnerships | Lab portal and doctor view screens, report formats from pilot labs, testing on real phones |

## Day by day

| Day | Date | Goal | Done when |
|---|---|---|---|
| 1 | Fri 11 Dec (from 12 PM) | Project setup, accounts, lab upload | A lab user can upload a PDF and it is stored |
| 2 | Sat 12 Dec | Database, patient record, SMS login | A patient logs in with an SMS code and sees the upload |
| 3 | Sun 13 Dec | Image check and OCR | Text comes out of PDFs and phone photos in Bangla and English |
| 4 | Mon 14 Dec | Structured extraction | Values come out as test, value, unit and range |
| 5 | Tue 15 Dec | Validator and test dictionary | Any number not in the source is rejected; tests map to the dictionary |
| 6 | Wed 16 Dec | Rules engine | High, low and critical flags by age and sex |
| 7 | Thu 17 Dec | Timeline, trends, repeat-test alerts | Results from several labs show as one timeline with alerts |
| 8 | Fri 18 Dec | Bangla summary and guardrails | Summaries pass the no-diagnosis, no-medicine check |
| 9 | Sat 19 Dec | Doctor code, QR card, SMS delivery | The full flow works end to end on a phone |
| 10 | Sun 20 Dec | Test on 200 sample reports, fix, deploy | Accuracy report published in the repo; live link works |

## Testing

- **Test set:** 200 sample reports in the formats of real Barishal and Dhaka labs, with fictional patient details.
- **Measures:** share of values read correctly (target 95%), flags correct against the reference ranges, summaries that pass every guardrail, time from upload to SMS (target under 5 minutes).
- Results go in `docs/evaluation.md` on Day 10.

## Demo Day (21 December)

- 10:00 AM to 12:30 PM: final integration and UI polish only.
- 2:00 PM: code freeze.
- Live demo: a lab uploads a report, the patient opens the Bangla summary, the doctor opens the timeline with a code, a QR scan shows the emergency card.
