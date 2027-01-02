# Batch Triage (dsh-batch-triage)

## What It Solves

Calling a model once per ticket on a large batch is expensive and brittle. `dsh-batch-triage` puts a deterministic rule prefilter on the main path: clear tickets are classified immediately by rules, and anything no rule can place (empty body, no rule match, no model configured, budget exhausted) becomes `needs_review` — never quietly filed as `routine`.

## Highlights

- **Never quietly `routine`**: An item is `routine` only when a rule says so and passes the malfunction guard (`MALFUNCTION_REPORTED`). Structured fields (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) outrank body wording.
- **Class precedence over table order**: `urgent` > `needs_review` > `routine`, so even a caller-supplied `rules` array cannot let a question rule swallow an outage or security report.
- **Documented exit-code ladder & `failOn`**: Cleanly distinguishes `0` (clean), `1` (findings, not failure), `2` (usage/config error), `3` (duplicate IDs), and `6` (model unavailable coverage gap); exports `CI_ACCEPTED = {0, 1, 6}`.
- **Offline & zero runtime dependencies**: No model, no service, no network, and no API key.

## Try This First After Install

> Run a quick workspace triage check with dsh-batch-triage and output a structured summary.

## Permissions & Boundaries

- **No model tier in this release**: Residual items honestly report `modelClass: unavailable` with exit code `6` instead of fabricating confidence scores.
- **Reject, never silently truncate**: Batches exceeding `maxItems` (default 64) or containing duplicate IDs are rejected rather than truncated or merged.
- **Inert options disclosed**: `policyId`, `tokenCap`, `timeoutMs`, and `batchSize` remain range-validated at load time and are explicitly documented as inert without a model tier.
