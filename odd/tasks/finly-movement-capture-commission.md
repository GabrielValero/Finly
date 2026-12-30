Objective: simplify Finly movement capture and add an editable commission to expense entries.
Branch: feat/movement-capture-commission · Delivery: single-pr · Tests: Vitest (`npm test`).
Risk: item 1 — add a persistent financial field and migrate existing transaction rows without changing their values.

## Specs

- S1 — Simplify movement capture according to `04-backlog/finly-simplify-movement-capture-and-add-commission.md`: prioritize price, currency, rate, concept, account, category and commission; place secondary controls in “Otros”. Verify the visible form preserves the existing capture/edit behavior for fields not changed.
- S2 — Add an editable commission to expenses in VES accounts only, initialized to 14 Bs for each new capture. Existing records have no commission (zero); editing an existing record must not add the default implicitly.
- S3 — Keep commission separately represented from the base amount, but include base amount plus commission in the expense debit, balance and applicable expense totals. Commission is in VES; do not add it to income or transfer flows.
- S4 — Persist and validate the commission across create/edit and backup export/restore, and migrate existing local databases without changing existing transaction values. Verify schema, migration, data-layer behavior and calculations through public interfaces.
- S5 — Run focused behavior tests, then `npm test`, `npm run lint`, and `npm run typecheck`; report unavailable checks truthfully. Do not change OTA policy or unrelated monetary rules.

## Tasks

- T1 — Implement commission domain, persistence, migration/backup compatibility and focused tests (inline; complete; commit: `4db0617`).
- T2 — Reorganize capture UI, connect editable commission and add focused UI/form tests (inline after T1; complete; commit: `4db0617`).
- T3 — Resolve develop merge conflicts, preserve both branches' behavior, regenerate the commission migration in sequence, run checks and reconcile vault notes (inline; in progress; merge commit: pending).

## Log

- L1 — User request: “Perfecto pasemos entonces ahora con la tarea 2”. This refers to the vault task “Simplificar captura de movimientos y agregar comisión”.
- L2 — User decisions: “Solo gastos” (commission scope); “Separada del importe” (store fee separately); “Solo cuentas VES” (currency/account eligibility); “14 Bs cada captura” (default; historical records remain zero); “Importe + comisión” (total expense debit and totals include both). Existing transaction code stores signed account-currency amounts and has no commission field; tests and backups cover affected paths. Validation, test runner availability and actual file surfaces must be confirmed before implementation.
- L3 — Preserved pre-existing local edits and evaluated them: schema, input, summary and transaction tests encoded intended commission behavior, but the production schema/domain/UI had not caught up. Implemented the VES expense-only field, default-zero migration, commission-aware balances/USD totals, version-2 backups with version-1 acceptance, and the primary capture form. Initial focused tests passed (35). The integrated data-layer/backup suite exposed a Node v23 `StatementSync.setReturnArrays` incompatibility in `tests/helpers/expo-sqlite-shim.ts`; adapted the shim to preserve duplicate SQL column values without that unavailable method, and the data-layer suite passed (8/8). Full suite passed (154/154); `npm run lint` and `npm run typecheck` passed; `git diff --check` passed.
- L4 — Final high-risk independent proof remains unavailable: the verifier could not prepare this worktree (`unsupported repository: ordinary single-root Git directory required`), and native review assessment returned `package-local-binary-missing`. No files were changed by the verifier. Report the review/verification blocker rather than treating the candidate as fully signed off.
- L5 — User requested commit and PR. Created local high-risk work-unit commit `4db0617` (`feat(capture): add editable VES expense commission`) on `feat/movement-capture-commission`; it contains 1,024 authored changed lines by the repository counter, above the ~400-line review budget. User selected a single PR. No push or PR was made because the native review gate remains unavailable. Pre-existing unrelated README rate/runtime edits remain unstaged and preserved.
- L6 — User confirmed the capture preview should include the commission only when a nonzero commission is actually charged: “Me parece bien, por supuesto siempre y cuando se cobre comision porque tambien se puede modificar”.
- L7 — Updated the converted expense preview to add only an actually charged VES commission; zero or non-applicable commission leaves the converted base amount unchanged. Added the helper test; focused tests passed (4/4), full suite passed (155/155), lint and typecheck passed, and `git diff --check` passed. Native review remains unavailable.
- L8 — User directed the merge and said: “Las revisiones nativas las hago propiamente, no es necesario que lo hagas tu. Haz el merge a develop”. Native review remains the user's responsibility; no native review operation is being run by the agent.
