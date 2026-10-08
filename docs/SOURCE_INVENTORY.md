# Source inventory — inspected 8 October 2026

Inspection covered the current repository, `UI_UX_MASTER_SPEC.md`, existing
Next.js / Base UI shell, FastAPI calculation/workflow/audit implementation, tests,
and supplied `project_sources` attachments. No original annex bytes were found.
Reference PDFs are accessible workspace attachments, **not committed repository
files or operational imports**. Access below is a dated inventory, not a live integration.

## Accessible bytes

| Accessible source | Location | Bytes | Pages | Classification / use |
|---|---|---:|---:|---|
| `01-Case-Semifinal-ABCC.pdf` | Supplied `project_sources` attachment | 11,855,056 | 14 | CASE FACT; scope and selected case terms, pp.8–12 |
| `02-GUIDEBOOK-SEMIFINAL-JEJAK-ABCC-2026.pdf` | Supplied `project_sources` attachment | 64,427,956 | 12 | CASE FACT; scanned competition guidance, OCR and visual review |
| Deterministic TL portfolio | `backend/operations/datasets.py` | Repository code | — | SYNTHETIC SANDBOX DATA; version `tl-portfolio-v2.1`, 12 isolated cycles |
| Canonical TL fixture | `backend/demo/source_data.py`, `backend/demo/state.py` | Repository code | — | SYNTHETIC SANDBOX DATA; preserved original working scenario |

SHA-256:

- Case: `9901cb8a8e365d6f2c640c27c1139e65cba722e96b65d74e7efd5348340edb6e`
- Guidebook: `540eab34d509cff4327dbac4dc9b1d93c5d0cac0ffca308834dfe906590c8af2`

The guidebook contains no operational policy, premium, claim, cash, or rate
records. No external case-annex link was treated as an accessible/imported file.

## Missing original operational sources

Case p.9 describes seven **artifact groups**, not a verified count of physical
files. Original filenames, row counts, actual statement population and bytes are
unknown. Each group is DATA NOT AVAILABLE; operational imports = **0**.

| Group | Described material | Accessible original bytes | Gap |
|---|---|---|---|
| A | Cedant premium submissions in four differing formats | No | No original premium/policy rows or mappings |
| B | Claim register, Jan 2025–Jun 2026 | No | No original claim observations |
| C | Unreconciled draft account statements | No | Actual statement identities/count unknown |
| D | Current-period bank movements | No | No original receipts/allocation evidence |
| E | Complete treaty terms | No | Selected PDF excerpts are references, not complete treaty records |
| F | Age/sex reinsurance rate tables | No | No original rates; do not generalize synthetic TL rates |
| G | 106-field standardized schema | No | Field dictionary, numbered definitions and mapping bytes absent |

## Classification boundary

- **CASE FACT:** two named cedants; four business lines (Credit Life with decreasing
  benefit); Jan 2025–Jun 2026 window; quarterly accounting; selected case terms.
- **CASE RULE:** TL commission 12.5% of standard risk premium; 24-month
  contestability reference; quarterly D+30 / D+45 / D+60 timeline references.
- **IMPORTED DATA:** no original annex inputs. CSV inputs uploaded by an analyst
  are labelled imported, with origin/rate authority unverified, and retained only
  in session memory. Accessible reference PDFs are not operational imports.
- **SYNTHETIC SANDBOX DATA:** canonical TL policy/premium/claim/draft/bank scenario;
  12 independently controlled cycles use versioned deterministic inputs. Bahtera
  Q2 2026 preserves the canonical scenario; the remaining 11 portfolios differ.
- **CALCULATED RESULT:** engine-derived integer-IDR cycle values and portfolio sums
  of those synthetic observations, including explicit contributing denominators.
- **ASSUMPTION:** sandbox account-to-cedant mapping, sandbox treaty reference IDs,
  canonical synthetic rate basis and workflow gate dependencies.
- **DATA NOT AVAILABLE:** originals A–G; actual population; non-TL account cycles;
  unreceived bank evidence; controlled A/E.

Two cedants × four lines × six quarters describe potential reporting scope.
They do **not** establish 48 original statements. The platform registry contains
two synthetic TL accounts and 12 observed sandbox cycles across 2025 Q1–2026 Q2.
They are not actual case statements. None is automatically released.

Machine-readable inventory: `backend/portfolio/catalog.py`; UI: `/sources`;
API: `GET /portfolio/catalog`. Counts are derived from source entries. No original
premium, claim, rate, policy, statement or cedant operating metrics were invented.
