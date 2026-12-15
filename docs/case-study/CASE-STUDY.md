# From CAD/CAM to Multi-Agent Engineering: The AIKE Open Source Case Study

**Version:** 1.0 (final documentation set)  
**Date:** 2026-12-15  
**Maintainer:** GitHub account `kuye1204`  
**Public projects:** [AIKE CRM Community](https://github.com/kuye1204/aike-crm) v0.1.0 · [AIKE CAD Viewer Community](https://github.com/kuye1204/aike-cad-viewer) v0.3.1  
**License:** Apache-2.0 for AIKE-authored code (third-party notices apply)

> **Evidence rule.** This case study uses surviving local records, application metadata, Git metadata and public release records. Unless marked UTC, timestamps are Asia/Shanghai (UTC+08:00). Every date has a source and a limit: file creation times are not labor time, Git commit times are not labor time, and AI session counts are not hours worked. No hours have been reconstructed from memory, and no productivity multiplier, revenue, user count or community impact is claimed.

## 1. Executive summary

AIKE is an industrial-engineering-led software effort maintained by the GitHub account `kuye1204`. Its verifiable software record starts on **2026-05-14** with a local Spring Boot project, moves through a CRM scaffold on **2026-06-03**, and enters an AI-assisted phase from **2026-09-13**. On **2026-10-15** the maintainer built a local Ollama/OpenCode environment on the existing workstation. A second phase then separated work between local coding/QA agents and cloud planning/review agents, coordinated through files, Git branches, GitHub issues and explicit human approval.

On **2026-12-15**, two sanitized repositories were published publicly: **AIKE CRM Community v0.1.0** and **AIKE CAD Viewer Community v0.3.1**. Both are extracted from working internal tools, not from a greenfield demo. The public CRM contains 43 passing backend unit tests; the public CAD viewer contains 11 passing Node tests. The repositories carry synthetic demo data, bilingual documentation, issue templates and CI workflows. No stars, forks, users, customers, revenue, downloads or community contributions are claimed.

The durable result is not a claimed speed-up. It is an auditable loop: **domain problem → local build → AI-assisted iteration → tests and evidence → sanitized release → feedback-gated maintenance**. The same loop produced an internal local-only MOTO storefront and a read-only file-manager pilot; those remain internal and are not presented as public or commercially validated products.

## 2. Founder's industrial-engineering skills and cross-domain path

The public record does not assert a degree, job title or years of experience. It does show a consistent body of CAD/CAM, design-for-manufacturing (DFM), 3D-printing and geometry-verification work on the same workstation that later hosted software development and local AI.

| Observed capability | Representative work product | What it demonstrates |
|---|---|---|
| Mechanical CAD and assembly work | Siemens NX and AutoCAD installations; multiple STEP/STL assemblies; an NX-based gear-train analysis with motion and fit checks | Ability to read, modify and reason about production-oriented 3D geometry |
| CAM and DFM | Mastercam 2026 installation; three revisions (A/B/C) of a customer-facing mold DFM review deck dated 2026-11-26 | Understanding of tooling, tolerances, manufacturing risk and customer communication |
| Geometry verification | Gear-train delivery check recording 5 solids, 401 assembly positions, 4,010 pair checks, maximum overlap 0.0 mm³ and contact ratios of 1.094 and 1.135 | Ability to turn a physical-engineering question into a repeatable numerical test |
| Additive-manufacturing preparation | Printability review, STL exports, pre-assembly checks and printable trial packages dated 2026-12-12 | Familiarity with print orientation, clearances and the gap between CAD geometry and a printable part |
| Repair, hardware and reverse-engineering exposure | NX gear inspection scripts, STEP repair/recovery work, and an Xgpro device-programmer installation | Cross-domain hardware/repair exposure beyond pure software |
| Technical-commercial translation | DFM decks, reverse-engineering quotation workflows and a product/inquiry site for motorcycle parts and custom engineering | Ability to connect shop-floor constraints to quotation, CRM and customer-facing software |

Two qualifications matter. First, these are **observed work products**, not a formal skills certificate. Second, the gear check is a local geometric verification, not a manufacturing certification. Its value in this story is that the maintainer already knew which questions to ask: where interference occurs, which interfaces must remain unchanged, what can actually be printed, and what a quotation must capture.

That domain context shaped the software. The CRM models customers, projects, quotations, payment plans and follow-ups because those are the actual documents of a small engineering workshop. The CAD viewer is local-first because customer drawings are confidential and sales staff may not have desktop CAD licenses. The file-manager pilot classifies "3D model", "process log" and "archive" because those are the artefacts found in real project folders. The MOTO work combines product display, B2B inquiry and custom-engineering intake because that is how a parts supplier receives demand.

The cross-domain path is therefore not "industrial engineer learns to code" as a slogan. It is a repeated translation: **physical constraints → data model → test → usable tool**.

## 3. Technical nodes, actual use and selection reasons

| Node | First recorded date | Actual use | Why it was selected | Main limit |
|---|---|---|---|---|
| Cursor | 2026-05-14 | First local IDE/profile; earliest surviving project `reverse-studio-erp` | Low-friction local coding environment | Earliest local artefact, not proof of first-ever programming |
| Java 21, Spring Boot 3.4.5, Spring Security/JWT, MyBatis-Plus 3.5.9, MySQL 8, Maven | 2026-06-03 | Internal CRM backend; public CRM Community core | Self-hostable, strongly typed, mature auth/ORM stack for transactional quote/payment/role data | Requires JVM and MySQL operations; public default tests exclude database-dependent integration tests |
| Vue 3, Vite, Pinia, Vue Router, Element Plus, Axios | 2026 CRM workstream | CRM administration and delivery boards | Fast component-driven UI with an established admin ecosystem | Public frontend has build/browser checks, not a unit-test runner |
| Next.js 16.4.5, React 19.3.0, TypeScript 5, Tailwind CSS 4, PostgreSQL (`pg`), Nodemailer | 2026-11-09 | Internal MOTO storefront, product/admin pages and inquiry API | One TypeScript stack for public pages, admin and form handling; PostgreSQL for inquiry persistence | MOTO V1.0 is verified locally only; public deployment is not done |
| Vue 3.5.45, TypeScript 5.9.3, Vite 7.3.7, Three.js 0.181.2 | 2026-11-07 | Browser CAD viewer frontend | Mature WebGL 3D viewport and fast static build | Browser app only; no packaged desktop binary |
| `occt-import-js` 0.0.23 (Open CASCADE WASM), `dxf-parser` 1.1.2, `pdfjs-dist` 5.7.284 | 2026-11 ISA/PDF workstream | STEP/STP, DXF and PDF viewing locally in the browser | Avoids server upload of confidential drawings; covers the formats customers actually send | STEP/STL measurements are mesh-approximate; DXF is an ASCII subset; no DWG/NX/SolidWorks; LGPL-2.1 obligations for `occt-import-js` |
| Node.js 24 built-in `http` and `node:test`, JSON index | 2026-12-15 | Internal read-only file-manager pilot; reuses the built CAD viewer | Zero new runtime dependencies; quick, inspectable, read-only pilot | Local pilot only; human confirmation and accuracy measurement are pending |
| Ollama 0.40.4 (later 0.40.21) | 2026-10-15 | Local inference for Qwen3.5 9B, `aike-coder:9b`, Devstral models and a Qwen2.5-Coder 32B adapter | Keeps prompts and files local; no per-token cloud fee; fits the existing RTX 5060 Ti 16 GB workstation | Not equivalent to larger cloud models; hardware/electricity cost not metered |
| OpenCode 1.19.0 | 2026-10-15/16 | Common agent workbench for local and cloud models; roles for implementation, review, QA and MCP design tools | Provider-agnostic; supports local Ollama and cloud providers; explicit edit/bash permissions | Agent output still requires review and tests; no automatic merge or deploy |
| Codex (Desktop/VS Code extension) | 2026-09-13 | Repository-grounded CRM work, GitHub/worker integration, CAD/STEP scripting, audits, packaging and release checks | Strong cross-file repository context and command execution inside a reviewed workspace | Session records do not measure hours or quality; human approval remains decisive |
| ChatGPT | 2026-09-17 (first ChatGPT-project workspace); 2026-10-17 (first explicitly imported ChatGPT reference in Codex) | Problem framing, local-model selection, design/render prompts and conversation references imported into Codex projects | Fast conversational exploration before repository work | Complete conversation history is not in the evidence pack; earliest direct conversation use, volume and time are not recorded |
| ComfyUI 0.41.0, SDXL Base 1.0, Canny ControlNet | 2026-10-17 | Local appearance-concept generation through an OpenCode MCP bridge | Visual exploration without uploading reference photos to a cloud image service | Concepts only; no dimensional, tolerance or manufacturing guarantee |
| GitHub | 2026-10-13 (connection work) | Internal coordination repo, issues/PRs, and public releases | Traceable review, tags and source-only release distribution | Public repositories currently have no community traction |

The selection pattern is consistent: **self-hostable where data matters, local-first where drawings matter, one shared agent workbench where model choice matters, and source-only releases where license/security risk matters**. The stack was not chosen to maximise novelty. Each node replaced a concrete manual step or an unacceptable data exposure.

## 4. Earliest local development record and true timestamp

The earliest surviving local software record is **2026-05-14 at 12:45:25 +08:00**, when the `reverse-studio-erp` directory and its first `backend` files were created on the workstation. A Spring Boot `pom.xml` followed within seconds, and roughly twenty Java source/configuration files were created between 12:45:25 and 12:46:45.

The timestamp is corroborated by three independent signals:

| Local time (UTC+08:00) | Record | Source |
|---|---|---|
| 2026-05-14 12:32:47 | Cursor profile directory created | NTFS directory `CreationTime` |
| 2026-05-14 (date only) | Cursor 3.3.30 user installation recorded | Windows uninstall registry `InstallDate` |
| 2026-05-14 12:45:25 | `reverse-studio-erp` project and backend files created | NTFS `CreationTime` |
| 2026-06-03 (date only) | MySQL Server 8.0 and Node.js 24.16.0 installations recorded | Windows uninstall registry `InstallDate` |
| 2026-06-03 13:12:47 | AIKE CRM folder and its first `pom.xml` created | NTFS `CreationTime` |

**Evidence limit:** this is the earliest surviving record in the audited local evidence set, not proof of the first line of code ever written. NTFS creation times can be preserved or reset by copying, imaging or extracting files, and registry install dates are coarse. The alignment of the IDE profile, project files and later runtime installations supports the date, but it does not turn the date into a measure of hours worked.

## 5. From local AI to multi-AI collaboration

### 5.1 Phases and dates

| Phase | Local date (UTC+08:00) | What changed | Recorded evidence |
|---|---|---|---|
| Local full-stack start | 2026-05-14 to 2026-06-03 | First Spring Boot project; CRM scaffold with Java/MySQL/Node | NTFS timestamps; install registry |
| ChatGPT/Codex planning and CRM work | 2026-09-13 to 2026-10-14 | First Codex thread on 2026-09-13 12:14:47; first CRM Codex session on 2026-09-17 13:39:28; GitHub connection request on 2026-10-13 | Codex local state DB; Codex project folders |
| Local AI environment | 2026-10-15 to 2026-10-18 | Local-model request at 17:38; Ollama runtime prepared at 17:57; Qwen3.5 9B warm-up at 22:26:45; OpenCode 1.19.0 configured; first OpenCode session on 2026-10-16 20:16:32; ComfyUI/SDXL added 2026-10-17 | Warm-up JSON; OpenCode local DB; local installation metadata |
| Role separation and sandbox coding | 2026-10-19 to 2026-10-24 | Coordination repository initialized 2026-10-19 19:44:20; local worker and cloud reviewer roles split; manual Devstral sandbox run completes on 2026-10-22 at 15:01:44 | Git initial commit; task/report files; bridge test report |
| Product expansion with parallel QA | 2026-11-07 to 2026-11-29 | CAD viewer starts 2026-11-07 15:36; MOTO Next.js starts 2026-11-09 21:31; MOTO inquiry MVP first commit 2026-11-27 20:03:10; unified B2B flow 2026-11-29 | OpenCode sessions; Git commits; MOTO evidence |
| Independent QA and public release | 2026-12-11 to 2026-12-15 | Cloud agents run independent CRM QA and architecture reviews; public candidates are sanitized; MOTO V1.0 frozen 2026-12-13; two repositories and releases published 2026-12-15 | OpenCode sessions; release manifest; GitHub API |

### 5.2 What became different from ordinary AI chat

Three mechanisms turned isolated prompts into a work system:

1. **Local inference was treated as infrastructure, not a chat toy.** Ollama served a local coding assistant, a CRM follow-up-draft endpoint and later Devstral coding models. The local environment included a model downloader, warm-up result, runtime logs, a permissioned OpenCode configuration and a separate ComfyUI design bridge. The local coding assistant was tested in an isolated project: read two files, modify `price.cjs`, run `node --test price.test.cjs`, and pass three cases (2026-10-16).
2. **Roles were separated.** A local-model worker (`小A`) handled bounded implementation, browser QA and CSS work; a cloud reviewer/coordinator (`DK`) handled read-only review, architecture and issue coordination. Both used OpenCode, but with different agent roles and permissions. The OpenCode database records **213 sessions from 2026-10-16 to 2026-12-15**, of which **140 used Ollama or the local adapter** and **73 used cloud/other providers**, across 30 calendar days.
3. **AI output was gated by harnesses.** The manual Bridge v2 test on 2026-10-22 ran a real local `devstral-vibe` model inside an isolated Git worktree. A seeded discount bug produced **3 pass / 2 fail** before the edit and **5 pass / 0 fail** after it. The run took **134.91 seconds**, finished in 8 steps, changed only `src/discount.js`, and had no file outside the allowlist. The model's attempt to use a shell tool was denied; the accepted diff came from file-write tools. The report explicitly states that this was a single manual sandbox run, not an enabled autonomous coding service.

Human gates remained: committed task files, allowlists, red/green tests, no automatic merge, no automatic production deployment, and CEO approval before public release.

## 6. Actual division of labour: ChatGPT, Codex, OpenCode and Ollama

| Component | Actual role in the record | Evidence | What it was not used for | Quantified record |
|---|---|---|---|---|
| **ChatGPT** | Conversational problem framing, local-model/tool selection, design and render prompts, and cached conversation references imported into Codex project workspaces | Codex sessions referencing prior ChatGPT conversations; ChatGPT-project workspaces; first Codex activity on 2026-09-13 | No evidence of ChatGPT directly editing the internal repositories or approving releases | Conversation count, hours and token use: **not recorded** |
| **Codex** | Repository-grounded agent: CRM work from 2026-09-17; local-model setup request 2026-10-15; GitHub/IssueWorker/Agent Dispatch repair 2026-11-09; CAD/STEP scripting 2026-11-22 onward; open-source inventory, audit, packaging and release checks 2026-12-15 | Codex local state database; Git commits; release documents | Not the sole author of the CRM or CAD products; not an autonomous approver | **34 user-started primary threads on 24 days** (2026-09-13 to 2026-12-12); 65 internal guardian/subagent threads excluded; hours **not recorded** |
| **OpenCode** | Shared workbench and permission layer for local and cloud agents; implementation, QA, browser tests, CSS, architecture review, GitHub workflows and MCP design tools | OpenCode local database; role/task files; local assistant documentation | Not a model itself; not allowed to bypass permissions or auto-merge | **213 sessions on 30 days** (2026-10-16 to 2026-12-15): 140 local-model sessions, 73 cloud/other; includes probes, tests and subagents, so it is not labor time |
| **Ollama** | Local inference runtime for Qwen3.5 9B, `aike-coder:9b`, Devstral Small 2/Devstral Vibe and a Qwen2.5-Coder 32B adapter | Local AI config, warm-up/result files, OpenCode provider records | No claim of parity with frontier cloud models; no claim that local inference is free of hardware/electricity cost | 140 local-model OpenCode sessions; inferencing cost and power use **not recorded** |
| **Human maintainer** | Domain judgement, requirements, task authorization, acceptance, license/scope decisions, release approval and final submission | Task briefs, release gate, CEO confirmations | Not replaced by the agents | Hours **not recorded**; this case-study round added 0 cash budget and no product features |

The division is therefore not "four chatbots doing the same thing". It is a layered system: **ChatGPT for framing, Codex for repository-grounded work, OpenCode as the multi-model workbench, Ollama for local inference, and a human for accountability**. The record does not prove that any single layer is always better; it shows where each was actually used and where its output still required tests or approval.

## 7. From internal R&D to public open source

### 7.1 Internal assets versus public projects

| Asset | Status on 2026-12-15 | Public? | Boundary |
|---|---|---|---|
| Internal AIKE CRM | Working internal CRM with later P0–P1.3 work, OCR/freelancer experiments and production-oriented deployment assets | **No** | Real data, internal history, deployment scripts and credentials excluded |
| **AIKE CRM Community v0.1.0** | Sanitized public subset of the validated internal CRM core | **Yes** | Customers/projects/quotations/payments/roles, Gmail OAuth metadata review + Mock provider; no generic SMTP/IMAP/Outlook; synthetic demo data only |
| Internal AIKE CAD Viewer | Working internal browser viewer for STEP/STP, STL, DXF and PDF | **No** | Internal delivery notes, manifests and history excluded |
| **AIKE CAD Viewer Community v0.3.1** | Sanitized public subset of the existing viewer | **Yes** | Browser-only; approximate measurements; ASCII DXF subset; no DWG/NX/SolidWorks; LGPL notice for `occt-import-js` |
| AIKE MOTO Store V1.0 | Internal local implementation; V1.0 archive frozen 2026-12-13 | **No** | Local admin and tests exist; public HTTPS, production database, DNS, real notification, verified SKUs and commercial demand are pending |
| AIKE File Manager MVP | Internal read-only pilot; 62-file trial on 2026-12-15 | **No** | Human confirmation, accuracy and timing pending; only a sanitized summary is included in `evidence/` |
| AIKE AI-coordination system | Internal issue/bridge/worker tooling for AI roles | **No** | Not part of either public release |
| Engineering CAD/gear/DFM projects | Internal customer/engineering work | **No** | Not published; no customer identifiers or drawings included |

### 7.2 Public release record

- **Public repository creation:** 2026-12-15T06:30:57Z for `aike-crm` and 2026-12-15T06:31:02Z for `aike-cad-viewer` (14:30:57 and 14:31:02 UTC+08:00), verified through the GitHub API.
- **Initial public commits:** CRM `60e7d8e` at 2026-12-15 13:32:26 +08:00; CAD viewer `80f7f63` at 2026-12-15 13:32:16 +08:00. Each repository has **one** initial commit; no internal Git history was copied, and no commits were backdated.
- **Annotated tags:** `v0.1.0` for CRM; `v0.3.1` for CAD viewer.
- **GitHub Releases:** published 2026-12-15T06:33:34Z and 2026-12-15T06:33:41Z (14:33 local), non-draft and non-prerelease, with screenshot ZIP assets only.
- **Live checks during this documentation pass:** `git ls-remote` matched the expected main commits and tags; GitHub API reported both repositories public, license `Apache-2.0`, `0` stars and `0` forks at the time of checking. Those zeros are recorded to make clear that **no adoption is claimed**, not as a target.

### 7.3 What open-source preparation actually added

The core CRM and CAD functionality pre-existed. The public-release work added or changed:

- CRM: an admin-only user-management page/API with last-admin protection; configurable CORS; environment-based database/JWT/backup configuration; removal of hard-coded internal origins; synthetic 23-table demo database; backend tests; CI; bilingual docs; issue/PR templates; Apache-2.0 and third-party notices.
- CAD viewer: an 11-test Node suite; removal of broken placeholder tests, backup copies and internal delivery labels; synthetic demo files for all four formats; CI; bilingual docs; Apache-2.0 plus LGPL-2.1 notice and source/relinking information for `occt-import-js`; screenshots.
- Both: clean single-commit public history, fresh-clone verification, and review of customer data, secrets, internal paths and third-party licenses. Source-only release assets; no prebuilt CRM JAR is attached.

The public projects should be understood as **maintained community subsets of real internal tools**, not as a claim that all internal systems have been open-sourced.

## 8. Verified results and test record

| Project / check | Result | Date and source | What it does and does not prove |
|---|---|---|---|
| CRM Community backend tests | **43 tests, 0 failures, 0 errors, 0 skipped** | Re-executed 2026-12-15 in the public candidate; `mvn test`; Surefire reports | Proves the recorded unit-test suite passes; excludes database-dependent integration tests from the default run |
| CRM Community fresh-clone verification | `mvn test` 43/43; `npm ci && npm run build` PASS | Release verification record, 2026-12-15 | Proves the published source can be cloned and built with documented prerequisites; build was not re-run in this final documentation pass because `node_modules` is intentionally absent |
| CRM Community demo smoke | PASS: login, dashboard, customers, projects, quotations, payments, users, B2B, Gmail mock; 23 tables; 3 B2C + 3 B2B synthetic customers | Release verification record, 2026-12-15 | Proves the synthetic demo works in the recorded environment; not a production or customer validation |
| CAD Viewer tests | **11 tests, 0 failures** | Re-executed 2026-12-15 in the public candidate; `npm test` | Proves the recorded Node suite passes |
| CAD Viewer fresh-clone/build verification | `npm ci` PASS; `npm test` 11/11; `npm run build` PASS | Release verification record, 2026-12-15 | Build was not re-run in this final documentation pass because dependencies are not committed; browser smoke opened STEP, STL, DXF and PDF with no console errors |
| MOTO V1.0 local acceptance | **47/47 tests PASS**; **8/8 PostgreSQL isolated tests PASS**; typecheck, lint and build PASS; admin login/product/image/publish/inquiry/CSV PASS; restart persistence PASS; desktop 1440 and mobile 390 screenshots PASS | `FINAL-ACCEPTANCE.json`, 2026-12-13; frozen archive manifest | Local implementation only. Public deployment status is **not deployed**; production database, DNS, HTTPS, real notification, verified SKUs, outreach and commercial results are pending/unverified |
| File Manager read-only pilot | **62 files / 1,654.9 MB** indexed; 45 3D models, 14 process logs, 3 archives; 0 unknown-type questions; scan 24 ms; **4/4 tests PASS** | `pilot-result.json`, 2026-12-15; re-ran `npm test` 2026-12-15 | Read-only classification trial on one authorized directory; human confirmation is **0**, accuracy is **null**, human time is **0 ms** and pending. No accuracy or efficiency claim is made |
| AI sandbox coding (manual Bridge v2) | Pre-fix **3 pass / 2 fail** → post-fix **5 pass / 0 fail**; 134.91 s; 8 steps; only `src/discount.js` changed; 0 unauthorized files | Bridge v2 test report, 2026-10-22 | One manual benchmark on synthetic code; not an enabled autonomous service and not an hours-saved measurement |
| Gear-train geometry delivery check | Re-import valid; 5 solids; 401 positions; 4,010 pair checks; max overlap 0.0 mm³; contact ratios 1.094 and 1.135 | `verification_summary.json`, 2026-11-22 | A local geometric check; not a manufacturing certification or customer acceptance claim |
| Public repository state | Both public, Apache-2.0, `main` and tags match; releases non-draft with screenshot assets; 0 stars / 0 forks at check | GitHub API and `git ls-remote`, 2026-12-15 | Confirms publication state and limits adoption claims |

**Interpretation.** These are real, recorded checks within their stated scope. They do not prove general reliability, security against all threats, market demand or commercial success. MOTO and the file manager are deliberately marked as local/internal; the public repositories are first releases with no adoption record.

## 9. R&D efficiency and operational metrics

Only the following quantified observations exist in the audited record. They are operational counts and single-run timings, not a productivity study.

| Recorded metric | Value | Source | Proper interpretation |
|---|---|---|---|
| Codex primary threads | 34 user-started primary threads on 24 days, 2026-09-13 to 2026-12-12 | Codex local state DB | Activity and breadth; not hours, not all coding, not output quality |
| Codex internal review/subagent threads | 65 guardian/subagent threads | Same DB | Internal automated review activity, excluded from primary count |
| OpenCode sessions | 213 sessions on 30 days, 2026-10-16 to 2026-12-15; 140 local-model / 73 cloud-other | OpenCode local DB | Use of a shared workbench; includes probes, tests and subagents; not hours |
| Manual sandbox coding run | 134.91 s end-to-end; 8 turns; 3/5 → 5/5 tests | Bridge v2 report | Cycle time for one synthetic benchmark, not a general speed-up |
| File-manager pilot scan | 62 files / 1,654.9 MB in 24 ms | Pilot result JSON | Indexing performance only; human confirmation time and accuracy pending |
| Calendar span from earliest local record to public release | 215 days (2026-05-14 to 2026-12-15) | NTFS and GitHub dates | Calendar elapsed time, not effort or productivity |
| Public test counts | CRM 43; CAD 11; MOTO 47; file manager 4 | Test records / re-runs | Test coverage counts, not quality scores |
| MOTO PostgreSQL isolated tests | 8 | Final acceptance JSON | Local integration test count only |

**Not recorded / 未记录:** total labor hours; hours per feature; human review hours; pre-AI baseline cycle time; hours saved; cost per feature; token or API spend; local hardware, electricity or depreciation cost; defect escape rate; change failure rate; ChatGPT conversation count or duration; duration of individual Codex/OpenCode sessions; maintenance hours; user adoption, retention, revenue or community contributions.

Because the baseline and time-on-task measurements are missing, **no efficiency multiplier, ROI, "X times faster" or equivalent claim is made**. The AI workflow's value in this record is traceability and division of labour, not a proven numeric speed-up.

## 10. Six-month maintenance commitment

The full plan is in [MAINTENANCE-ROADMAP.md](MAINTENANCE-ROADMAP.md). Its binding constraints are:

- Combined routine maintenance for both repositories is planned at **no more than 4 hours per calendar month**.
- Work is **feedback-gated**: actual user reports are triaged first; speculative features are not added just to fill a roadmap.
- **Major security issues are assessed separately** and may require an explicit decision outside the 4-hour guideline.
- OpenAI program benefits, if granted, are used **only under the terms of the actual program** and are not treated as a revenue assumption, operating budget or precondition for maintenance.
- Any benefit is reported honestly; maintenance continues at the same time cap if support ends.

## 11. Limitations, evidence quality and information protection

1. **Timestamp sources:** NTFS creation/modification times, Git author/committer dates, local application databases (Codex/OpenCode), JSON evidence files generated by local test scripts, and GitHub API timestamps. Local time is Asia/Shanghai (UTC+08:00); GitHub timestamps are UTC.
2. **Known limits:** NTFS timestamps can be altered by copying/extracting; Git commits record when a commit was made, not how long work took; session databases record creation/update times and can include idle periods, probes, retries and subagents; a single run is not a benchmark; local test passes are not production guarantees.
3. **Memory rule:** no historical hours were reconstructed from recollection. Missing indicators are written as **not recorded** (未记录).
4. **Information protection:** this package contains no raw internal Git history, session transcripts, customer names, customer drawings, credentials, tokens, API keys, internal hostnames or internal absolute paths. The evidence folder contains only aggregated, sanitized summaries.
5. **Synthetic public assets:** public screenshots and demo data are synthetic. MOTO's local acceptance used synthetic `.example.invalid` inquiry data; the real MOTO environment is not published.
6. **Legal/licensing:** the license review is technical compliance work, not legal advice. The CRM's default release is source-only; the CAD viewer includes the unmodified LGPL-2.1 `occt-import-js` WASM with notice and source/relinking information.
7. **No community or commercial claims:** at verification, both public repositories had 0 stars and 0 forks. MOTO is not publicly deployed; the file manager is a read-only pilot with human confirmation pending.

## 12. Conclusion

AIKE's path is best described as **domain-first, AI-assisted engineering**. The maintainer's CAD/CAM and manufacturing experience defined the problems; local software built the tools; ChatGPT and Codex expanded planning and repository-level execution; OpenCode and Ollama made local and cloud model use inspectable; tests, evidence files and human gates kept the loop accountable.

The public outcome is deliberately modest and verifiable: two sanitized Apache-2.0 community projects, 43 CRM backend tests, 11 CAD viewer tests, documented limits, and a maintenance cap tied to real feedback. The internal pipeline is broader than the public release and is kept separate. Further claims should wait for real users, real maintenance records and real commercial evidence.
