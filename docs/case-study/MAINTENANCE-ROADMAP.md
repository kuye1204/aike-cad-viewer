# AIKE Open Source — Six-Month Maintenance Roadmap

**Adopted:** 2026-12-15  
**Maintainer:** GitHub account `kuye1204`  
**Scope:** [aike-crm](https://github.com/kuye1204/aike-crm) and [aike-cad-viewer](https://github.com/kuye1204/aike-cad-viewer)  
**Planning window:** 2027-01-01 through 2027-06-30 (the first six calendar months after the 2026-12-15 public release). If program onboarding arrives later, shift the same sequence; do not compress it into a shorter period.

## 1. Binding constraints

1. **Time cap.** Combined routine maintenance for both repositories is planned at **no more than 4 hours per calendar month**. This is a planning cap, not a service-level agreement or a 24/7 support promise.
2. **Feedback-gated.** Actual user reports are triaged before any code work. No speculative features are added to fill the roadmap. If there is no real feedback, unused time stays unused.
3. **No new features by default.** Bug fixes, security fixes, dependency/compatibility fixes and documentation corrections are in scope only when justified by real feedback or a concrete security/license issue. New formats, providers, hosting services, billing, desktop packaging and AI features are out of scope unless separately funded and explicitly accepted.
4. **Security is separate.** A major security issue is assessed on its own and may require an explicit decision outside the 4-hour guideline. The cap is not a reason to ignore a critical vulnerability.
5. **No dependence on OpenAI support.** Any OpenAI program benefit, if granted, is used strictly under the terms of the actual program. It is not treated as a revenue assumption, operating budget, staffing plan or precondition for maintenance. If no benefit is granted or support ends, this plan continues unchanged at the same cap.
6. **Data and privacy.** Public repositories remain synthetic-data only. No real customer data, drawings, credentials, tokens, internal paths or internal Git history are published. MOTO and the file-manager pilot remain internal unless a separate sanitization and approval process is completed.
7. **No manufactured traction.** Stars, forks, downloads and community size are not targets. The plan reports actual activity only.

## 2. Operating model

| Monthly block | Planned time | Purpose | Trigger |
|---|---:|---|---|
| Baseline hygiene | up to 2 h | CI health, issue triage, dependency/license alerts, release integrity, security reporting channel | Always |
| Feedback reserve | up to 2 h | Reproduce, fix and test accepted real issues; prepare a patch release if warranted | Only when a real issue or accepted PR exists |
| **Total** | **≤ 4 h** | — | Unused reserve is not converted into feature work |

- Time is recorded in 15-minute increments per repository, including triage and review, not only coding.
- A normal change path is: issue → reproduction/evidence → focused patch → automated test or documented manual check → human review → release note. AI tools may assist, but no AI output is auto-merged or auto-released.
- Direct commits to `main` are limited to trivial documentation corrections. Behavioral changes go through a pull request and passing CI.
- If the monthly cap is exceeded by a security or regression emergency, the overage and reason are recorded in the next maintenance report.

## 3. Intake and decision rules

**Accepted by default**

- Reproducible bug in a documented feature.
- Regression caused by a supported dependency or runtime update.
- Security vulnerability or credential/data-exposure risk in the public code.
- Documentation error that prevents installation, build or safe use.
- Small compatibility fix required to keep current supported environments working.

**Deferred or declined by default**

- New product features, UI redesigns or "AI improvements" without a concrete user problem.
- New file formats, email providers, databases, deployment platforms or desktop packaging.
- Hosting, managed service, customer-specific customization or consulting.
- Changes requiring real customer data or non-synthetic fixtures.
- Large refactors with no user-visible defect.
- Marketing, growth or community-incentive work.

Every accepted issue receives one of four outcomes: fixed, documented workaround, deferred with reason, or declined with reason. "No action" is not an allowed state for a reproduced bug.

## 4. Month-by-month plan

| Month | Primary work | Time box | Exit condition |
|---|---|---:|---|
| **Month 1 — Jan 2027: Baseline and intake** | Verify CI on both repositories; confirm issue labels and templates; enable private vulnerability reporting if the repository plan supports it and add a short `SECURITY.md` reporting route; freeze the released tags as the maintenance baseline; check README links and install instructions | 2 h baseline + 0–2 h reserve | CI status known; security reporting route documented; no feature work; baseline recorded |
| **Month 2 — Feb 2027: Dependency and license check** | Review dependency/security alerts; verify third-party notices, Apache-2.0 files and the `occt-import-js` LGPL-2.1 notice/source offer; triage any real feedback; patch only if a concrete issue exists | ≤ 4 h | Each alert has a decision; no unresolved critical alert without a written note; no release unless required |
| **Month 3 — Mar 2027: Feedback-driven fixes** | Work only on accepted real issues; add a regression test or reproducible manual check; update changelog if behavior changes | ≤ 4 h | Every accepted issue has an outcome; no speculative feature work |
| **Month 4 — Apr 2027: Security and compatibility window** | Re-check security/language-runtime compatibility; review documentation errors that actually blocked a user; prepare a patch only if justified | ≤ 4 h | Documentation and license state remain accurate; security items assessed; no new features |
| **Month 5 — May 2027: Optional patch release** | If accepted fixes have accumulated, publish a patch/minor release with tests, changelog and upgrade notes; otherwise publish no release | ≤ 4 h | Release exists with evidence, or a no-release note explains why |
| **Month 6 — Jun 2027: Maintenance report and continuation decision** | Publish a short report: actual hours, issues opened/closed, PRs, releases, security items, dependency status and open risks; decide whether to continue at the same cap, pause non-security work, or archive | ≤ 4 h | Report published; continuation/pause/archive decision recorded; no new feature roadmap added |

## 5. Monthly reporting fields

Record only what exists:

- Actual maintenance minutes per repository (total must remain ≤ 4 h unless an emergency overage is documented).
- Issues opened, accepted, fixed, deferred and declined.
- Pull requests opened, merged and rejected.
- Releases published, with test evidence.
- Security reports (counts and resolution status; no exploit details in public).
- Dependency/license status and any unresolved risk.
- Carry-over items and next-month decision.

No hours-saved figure, productivity multiplier, revenue estimate or adoption target is required or claimed.

## 6. Security handling

- Do not open a public issue containing vulnerability details, customer data, tokens or credentials.
- Use GitHub private vulnerability reporting if enabled, or the private contact route in the repository profile.
- Assess affected versions and practical impact; prefer a minimal fix, test and patch release.
- If a critical issue cannot be fixed within the monthly cap, record the exception, publish a mitigation/workaround when safe, and consider disabling the affected feature or slowing non-security work.
- No fixed response-time SLA is promised. The commitment is triage in the monthly maintenance window and honest disclosure of unresolved risk.

## 7. Pause and archive rule

If the maintainer cannot sustain the 4-hour monthly window, or if maintenance demand exceeds capacity for two consecutive months without a funded plan, non-security work pauses and the repositories may be marked read-only/archived with a clear notice. Archiving is preferred over claiming maintenance that is not happening. Existing source and license notices remain available.

## 8. Out of scope for the six months

- New product features or commercial editions.
- Public deployment of MOTO or the file manager.
- Managed hosting or customer support.
- New email/file-format providers or desktop installers.
- Publishing real customer datasets, drawings or internal deployment assets.
- Marketing campaigns, paid promotion or community growth targets.
- Using OpenAI program benefits as a budget guarantee.

## 9. 中文要点

- **时间上限：** 两个仓库合计常规维护每月不超过 4 小时；其中最多 2 小时做基线巡检，最多 2 小时作为真实反馈修复预留；没有真实反馈时，预留时间不用于新增功能。
- **反馈触发：** 只处理可复现缺陷、安全/依赖问题、阻断安装使用的文档错误；不主动增加新功能、新格式、新 provider、部署托管或桌面打包。
- **安全例外：** 重大安全问题单独评估，必要时可超过 4 小时，但必须记录原因并给出处置/缓解说明；不承诺固定响应 SLA。
- **OpenAI 权益：** 如获批，严格按实际计划条款使用；不作为经营预算、收入或维护前提；权益结束仍按同一上限维护。
- **月度节奏：** 1 月基线/安全报告入口；2 月依赖与许可；3 月真实反馈修复；4 月安全与兼容性；5 月仅在确有修复时发补丁版；6 月发布维护报告并决定继续、暂停或归档。
- **记录口径：** 只记录实际工时、Issue、PR、Release、安全事项与依赖状态；不主张 Stars、用户数、收入或效率提升倍数。
