# PyGround release candidate 4

Release decision remains open. The public deployment at 7de85999c37640c80370f640e7da53df49484856 was the comparison build. These changes are for evaluation. The pilot has no recorded learner outcomes.

| Work | Evidence | Remaining question |
| --- | --- | --- |
| Daily lessons | 90 new conceptual explanations, paper predictions and walkthroughs. Existing preparation, debugging, repair and transfer work retained. | Can beginners apply them unaided? |
| Progression | 24 interactive prerequisites including probability, local slopes and attention. Day numbers preserved for existing learners. | Check difficulty transitions with participants beyond week one. |
| Practice variety | 200 entries per topic. 372 core and separately authored problems, 550 individual operations and 3,478 two-operation combinations. Added 4,028 extra diagnostic examples with a skipped step. | The combinations still reuse operations. Do not present them as independent concepts. |
| Grading | 4,500 scripts passed 224,910 public cases. 100 targeted misconceptions rejected by an incorrect value. Sample-only answers rejected on all 4,499 variable tasks. | Await external answers for the blinded sample. No secure hidden tests or certification claims. |
| Speed | Catalog shrank from 691,996 to 262,721 bytes. Local path warm-up took 4.30–5.27 seconds in two runs. Day 1 reached a passing result in 64–66 ms after warm-up. | Direct cold browser entry can still take seconds. Test slower hardware and networks. |
| Mobile | 394 emulated layout checks, 70 axe scans and 86 focused touch checks. Chrome only. | Real iOS, Android, Safari, physical keyboard and screen-reader checks. |
| Account | Live email sign-in and two-way workshop draft sync passed on the public deployment. Temporary login removed. Test progress may remain under its anonymous ID. | Verified deployed owner checks, ID bounds, field allowlists and 32,000-character draft limit in Firebase. Email, Google and GitHub are enabled and pygroundstudio.github.io is authorized. The previous Pages domain is also authorized. Live Google and GitHub sign-ins still need user testing. |
| Pilot | Prepared seven-day organizer instructions and private blank worksheet. | Recruit 5–10 adult volunteers. No outcome assumed. |

## Reproduce the independent comparison

Run the following from the repository root using Python 3.12 and Node. Store outputs outside the public tree. Give the external reviewer only the blind packet. For each task the three inputs are positional argument lists. Ask for one expected value per input and notes on ambiguous requirements. Compare the returned file before resolving differences. Record disagreements before amending fixtures. Numerical or formatting differences require individual review.

```sh
python tools/applied.py ../candidate-bank
node tools/blind-review.cjs ../candidate-bank ../reviewer-100.json
node tools/blind-review.cjs ../candidate-bank ../differences.json ../PyGround-review-response.json
python tests/mutations.py ../candidate-bank ../results.json
python tests/course.py
```

## Pilot

Follow the [pilot protocol](pilot.md). Use the same build for the full week. Keep anonymous session data outside the checkout. Run `python tools/pilot-report.py ../pilot-sessions.csv` with the private worksheet. Check the first independent attempt separately from a retry with help. Investigate repeated blockers and retest revisions. A first-week trial cannot establish the effectiveness of the advanced units.
