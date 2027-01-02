# Screenshot Storyboard — dsh-batch-triage

## Planned Visual Assets (1440x900, Sanitized)

| Shot | Target File | Content |
| --- | --- | --- |
| 1 | `docs/assets/tool-card.png` | `batch_triage` DSH tool card classifying synthetic outage (`urgent`), install question (`routine`), and unknown wording (`needs_review` + `NO_RULE_MATCHED`) |
| 2 | `docs/assets/malfunction-guard.png` | Question-plus-malfunction ticket blocked from becoming `routine` (`MALFUNCTION_REPORTED`) |
| 3 | `docs/assets/exit-summary.png` | Summary showing `exitCode`, `exitBasis`, `urgentIds`, and `escalatedIds` |

## Capture Notes

- Use synthetic tickets only; omit any real customer emails, internal hostnames, or tokens.
- Keep `README-zh.md` preserved on disk as a legacy reference while shipping the 11 standard READMEs and `docs/MARKET-{zh,en}.md`.
