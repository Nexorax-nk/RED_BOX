<div align="center">

<img src="assets/redbox-icon.png" width="92" alt="Redbox Logo" />

<h1>Redbox — Autonomous Cloud Coding Agent & Mobile IDE</h1>

<p><b>Your full engineering environment in the cloud. Import GitHub repositories, orchestrate autonomous coding agents, answer voice decision calls, run sandboxed Fargate tests & live Bash terminals, and ship reviewed Draft PRs directly from your phone — powered by AWS.</b></p>

<p>
<a href="#hld-1--complete-system-architecture"><img src="https://img.shields.io/badge/AWS_Cloud--Native-11_Services_%C2%B7_5_Stacks-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" alt="AWS Cloud-Native"/></a>
<a href="#core-features"><img src="https://img.shields.io/badge/Mobile-React_Native_0.88_%C2%B7_Expo_58-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native"/></a>
<a href="#demo-video"><img src="https://img.shields.io/badge/Demo_Video-Walkthrough_Slot-DC2626?style=for-the-badge&logo=youtube&logoColor=white" alt="Demo Video"/></a>
<a href="#license"><img src="https://img.shields.io/badge/License-MIT-0D9488?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License"/></a>
</p>

<p>
<img src="https://img.shields.io/badge/Amazon_Bedrock-gpt--oss--20b_%E2%86%92_120b_Escalation-1E293B?style=flat-square&logo=amazonaws&logoColor=FF9900" alt="Amazon Bedrock"/>
<img src="https://img.shields.io/badge/Compute-ECS_Fargate_Sandboxes_%2B_xterm.js-1E293B?style=flat-square&logo=amazonecs&logoColor=38BDF8" alt="ECS Fargate"/>
<img src="https://img.shields.io/badge/Queue_%26_State-API_Gateway_%2B_SQS_%2B_DynamoDB-1E293B?style=flat-square&logo=amazondynamodb&logoColor=34D399" alt="SQS DynamoDB"/>
<img src="https://img.shields.io/badge/Storage_%26_Voice-S3_%2B_Polly_%2B_Budget_Guardrail-1E293B?style=flat-square&logo=amazons3&logoColor=F87171" alt="S3 Polly Budgets"/>
</p>

<table>
<tr>
<td align="center" valign="middle">
<a href="docs/Redbox-Final-Architecture.pdf">
<img src="docs/Redbox-Final-Architecture.png" alt="Redbox End-to-End AWS Architecture Blueprint" width="560" />
</a>
<br/>
<sub><b>End-to-End AWS Cloud Architecture</b> · <a href="docs/Redbox-Final-Architecture.pdf">Open Architecture PDF</a> · <a href="docs/AWS-SERVICES.md">AWS Operations Guide</a></sub>
</td>
<td align="center" valign="middle">
<img src="assets/redbox.png" alt="Redbox Mobile Launch Screen" width="144" />
<br/>
<sub><b>Redbox Mobile App</b></sub>
</td>
</tr>
</table>

</div>

---

## Quick Links & Judge Access

| Resource | Details / Link | Purpose |
| :--- | :--- | :--- |
| **Android Installable APK (`v1.0.0`, build `2`)** | [**Download Redbox APK (Google Drive)**](https://drive.google.com/file/d/18buQsaex4d5HA6CQKmc8KCK0XE7bYBds/view?usp=sharing) · [EAS Mirror](https://expo.dev/artifacts/eas/hr52egctcefNdzL6-5xVzhhIskckgqc-EnXgk2C0seQ.apk) | Signed internal release APK (`app.redbox.mobile`) with one-time onboarding & live quota meter |
| **Private Judge Access** | *Invite code shared privately in submission* | Timing-safe SHA-256 invite check (`server/judge.mjs`) with 30-day review window (**until Jan 20, 2027**) |
| **Live Cloud Endpoint** | `https://yvph9glr56.execute-api.us-east-2.amazonaws.com` | Public HTTPS API Gateway v2 → VPC Link → Cloud Map SRV → ECS Fargate (`us-east-2`) |
| **GitHub Repository** | [https://github.com/Nexorax-nk/RED_BOX](https://github.com/Nexorax-nk/RED_BOX) | Full source code for Expo client, Express/AWS orchestrator, IaC stacks, and unit tests |
| **Demo Video (YouTube)** | *Slot ready in [Demo Video](#-demo-video)* | Add your YouTube link when recording is uploaded |
| **Architecture Blueprint** | [`docs/Redbox-Final-Architecture.pdf`](docs/Redbox-Final-Architecture.pdf) | Full visual architecture diagram, routing layers, and service map |
| **Open Source License** | [MIT License](LICENSE) | Open source under MIT |

---

## Table of Contents

1. [Demo Video](#demo-video)
2. [Problem Statement](#problem-statement)
3. [Solution Overview](#solution-overview)
4. [Core Features](#core-features)
5. [HLD 1 — Complete System Architecture](#hld-1--complete-system-architecture)
6. [HLD 2 — AWS Cloud Infrastructure & Routing](#hld-2--aws-cloud-infrastructure--routing)
7. [HLD 3 — Autonomous Coding Agent Architecture](#hld-3--autonomous-coding-agent-architecture)
8. [UML Sequence Diagram — Agent Call & Execution Flow](#uml-sequence-diagram--agent-call--execution-flow)
9. [AWS Services Deep Dive](#aws-services-deep-dive)
10. [Security, Isolation & Cost Governance](#security-isolation--cost-governance)
11. [Repository Structure](#repository-structure)
12. [Judge Evaluation & Local Setup](#judge-evaluation--local-setup)
13. [License](#license)

---

## Demo Video

> **YouTube Walkthrough Slot:** Paste your YouTube video URL/ID below as soon as your walkthrough video is uploaded (`https://youtu.be/YOUR_VIDEO_ID`).
<!--
<div align="center">
  <a href="https://youtu.be/YOUR_VIDEO_ID">
    <img src="https://img.youtube.com/vi/YOUR_VIDEO_ID/maxresdefault.jpg" alt="Redbox End-to-End Walkthrough" width="640" />
  </a>
</div>
-->

---

## Problem Statement

Modern software engineering stops the moment a developer steps away from their laptop. When urgent bugs, failing CI runs, or review feedback arrive while commuting or on-call, existing mobile workflows fail across four critical dimensions:

1. **Mobile Devices Cannot Safely Execute Real Toolchains:** Phones cannot clone arbitrary repositories, run isolated Node/Python test suites, or execute interactive Bash commands without draining battery or risking local state.
2. **Naive Mobile AI Assistants Lose Context & Hallucinate Edits:** Copy-pasting snippets into generic chat apps fails on real multi-file codebases. Without repository ranking, symbol `grep`, and exact diff patching, models break indentation, CRLF line endings, and unrelated code.
3. **Silent Blocking on Ambiguous Product Decisions:** Autonomous coding tasks frequently hit architectural forks (*"Should authentication use Google OAuth, email/password, or both?"* or *"Stripe or Razorpay for test checkout?"*). Background agents either guess blindly or stall quietly until the user manually opens a dashboard hours later.
4. **Insecure Credentials & Unchecked Destructive Pushes:** Shipping OAuth tokens or AWS secrets inside a mobile binary exposes user credentials, while unverified AI edits committed straight to `main` break production branches.

---

## Solution Overview

**Redbox** bridges a fast, mobile-first **Expo / React Native IDE** with a dedicated, isolated **AWS cloud engineering plane**:

- **Zero-Footprint Mobile Client:** The phone app ships **no OAuth secrets, no AWS keys, and no local repo clones**. Every session is mediated by short-lived GitHub App Device Flow tokens held strictly in server memory (`1h` max TTL) with SHA-256 hashed session state tracked in DynamoDB.
- **Persistent S3 Workspace Overlays:** Instead of re-cloning gigabytes on every request, Redbox snapshots repository trees into **Amazon S3 (`AES256`)** and applies incremental UTF-8 overlays so edits, diffs, file browsing, and branch resets happen in milliseconds.
- **Self-Escalating Multi-Model Agent (`Amazon Bedrock`):** Lightweight edits route to **`openai.gpt-oss-20b`** for speed, while complex architectural prompts (auth, security, refactoring, multi-file changes) or failed steps automatically escalate to **`openai.gpt-oss-120b`** with per-model throttling cooldowns.
- **Voice-Enabled "Agent Calls":** When ambiguity is detected before code generation (`server/decisions.mjs`), Redbox suspends the workspace cleanly, dispatches a notification (`redcall.wav`), opens a full-screen incoming call interface, speaks the question and choices aloud (**Amazon Polly** / speech synthesis), accepts hands-free spoken replies (`expo-speech-recognition`), and resumes execution through **API Gateway → SQS → DynamoDB**.
- **Ephemeral Fargate Execution & Safe PRs:** Every test verification and live `xterm.js` Bash session runs inside locked-down **`AWS Fargate`** containers (`CapDrop: ALL`, UID `1000`, HTTPS-only egress) synced back to S3, and verified changes publish exclusively to **new `redbox/<id>-<version>` Draft PR branches**.

---

## Core Features

| Capability | Technical Implementation | User Experience |
| :--- | :--- | :--- |
| **Smart Onboarding & Demo Mode** | `Preloader` + 3 intro slides (`App.tsx`) persisted once via `expo-secure-store`; offline Demo Workspace mode via Zustand (`src/lib/demo.ts`) | Fast cold launch, zero repeat onboarding clutter, instant exploration even before signing in |
| **GitHub App Device Flow** | Scoped GitHub App (`Redbox-Nexorax`) authorization via `POST /auth/start` & throttled `/auth/poll` (`server/server.mjs`) | Repository-level permissions only; no broad PATs or secrets stored on the device |
| **Agent Studio & File IDE** | Virtualized `FlatList` file explorer, in-app code editor with dirty-tab guard, memoized markdown chat thread, and chunked diff viewer (`Studio.tsx`) | Smooth 60 FPS scrolling and zero typing lag even on budget Android hardware |
| **Agent Call & Voice Decisions** | Ambiguity detector (`decisions.mjs`), full-screen `CallScreen` (`AgentHub.tsx`), spoken choice NLP (`spoken.ts`), and Polly MP3 endpoint | Literally "answer a call" from your coding agent while the app is minimized |
| **Live Fargate Bash Terminal** | Embedded `xterm.js` WebView (`Shell.tsx` + `server/terminal.html`) backed by an interactive Fargate PTY + bidirectional S3 file delta merge (`sync.mjs`) | Run real shell commands remotely; any files modified in Bash appear in **Review** |
| **Diff Review & Draft PRs** | Unified patch generation (`diff`), per-file discard, branch snapshot tracking (`base` commit continuity), and Draft PR creation (`workspace.mjs`) | Inspect `+`/`-` diffs cleanly before publishing to an isolated draft branch |
| **Per-Account Quotas & Admin UI** | Live `POST /auth/usage` tracking (`judge.mjs`) rendered as **Daily Review Quotas** bars inside `Profile.tsx` | Judges and testers immediately see remaining agent, compute, and voice allowances |

---

## HLD 1 — Complete System Architecture

Redbox separates **lightweight mobile presentation** from **stateful orchestration** and **ephemeral compute isolation**, so phones remain fast while heavyweight compilation, inference, and Git operations run reliably in the cloud.

```mermaid
flowchart TB
    Dev(["Developer / Judge"]) --> Client

    subgraph Client["Mobile Client Plane (Expo 58 · React Native 0.88)"]
        Onboard["Preloader + One-Time Intro\nSecureStore Flag"]
        AuthUI["Invite Gate + GitHub Device Flow\nInvite.tsx · Connect.tsx"]
        HomeUI["Home + Workspaces + Profile\nDaily Quotas · Demo Store"]
        StudioUI["Workspace IDE (Studio.tsx)\nAgent Chat · Files · Diff Review"]
        ShellUI["Live Cloud Terminal\nxterm.js WebView (Shell.tsx)"]
        CallUI["Incoming Call Screen & Voice\nAgentHub.tsx · Expo Speech"]
    end

    Client -->|"HTTPS REST + X-Redbox Header"| Edge["API Ingress & Rate Control\nAPI Gateway yvph9glr56 → Cloud Map SRV"]
    Edge --> Orch["Express 5 Orchestrator & SQS Worker\nserver/preview.mjs · server.mjs · judge.mjs"]

    Orch -->|"OAuth · Trees · Tarballs · Draft PRs"| GitHub[("GitHub App & REST API\nRedbox-Nexorax")]
    Orch -->|"Agent Inference & Escalation"| AI["Amazon Bedrock + Amazon Polly\ngpt-oss-20b / 120b · Joanna Voice"]
    Orch -->|"Async Dispatch & Lease State"| QueueState["API Gateway IAM → SQS + DLQ\nDynamoDB TTL Session/Job Store"]
    Orch -->|"Snapshots · Overlays · Diffs"| Storage[("Amazon S3 AES-256\nWorkspace State & IO")]
    Orch -->|"RunTask · StopTask"| Compute["AWS Fargate Sandboxes\nTest Runner + Interactive Bash PTY"]

    Compute -->|"Presigned S3 IO & Delta Sync"| Storage
    Orch -->|"Metrics & Logs"| Monitor["Amazon CloudWatch\nLogs · Redbox/Agent Metrics · Alarms"]
    Monitor -.->|"Budget $100 Trigger"| BudgetCut["AWS Budgets → SNS → Shutdown Lambda\nAuto-Throttle & Scale ECS to 0"]
```

---

## HLD 2 — AWS Cloud Infrastructure & Routing

This infrastructure design spans five CloudFormation templates (`infra/`) isolating ingress, worker queues, stateful storage, sandbox compute, and cross-region cost governance (`us-east-2` runtime + `us-east-1` AWS Budgets):

```mermaid
flowchart TB
    Phone["Redbox APK / Web\napp.redbox.mobile"] -->|"1. HTTPS API Calls"| APIGW["Amazon API Gateway v2\nyvph9glr56 · 25 RPS / 50 Burst\nx-redbox-source IP Forwarding"]
    APIGW -->|"2. Private VPC Link (feoz5q)"| CloudMap["AWS Cloud Map\nPrivateDnsNamespace redbox-review.internal\nSRV Port 8190 · TTL 15s"]

    subgraph VPC["Amazon VPC (vpc-0f1efff3f777fa0f9 · us-east-2)"]
        CloudMap --> Server["ECS Fargate Service: redbox-judge-server\n512 CPU · 1024 MB · SG sg-00ec1e21ed20621a8\nBootstraps 5.5 MB Runtime Bundle from S3"]

        subgraph SandboxSG["Isolated Worker Security Group (sg-0fb1d3fbfa3783ef0 · Egress TCP 443 Only)"]
            WorkerTask["Fargate Test Worker\nWorker-lV1KrGO6op2p:1 (256 CPU · 512 MB)\ntimeout 180s · UID 1000 · CapDrop ALL"]
            TermTask["Fargate Bash Container\nredbox-interactive:1 (256 CPU · 512 MB)\ntimeout 1800s · script PTY · File Sync"]
        end
    end

    Server -->|"IAM SigV4 POST /jobs"| DispatchGW["API Gateway IAM Dispatch\n4tsawb27og (Execute-API Auth)"]
    DispatchGW -->|"AWS_PROXY SQS-SendMessage"| SQS["Amazon SQS Jobs Queue\n120s Visibility · MaxReceiveCount 3"]
    SQS -->|"After 3 Failures"| DLQ["SQS Dead Letter Queue\n24h Retention"]
    DLQ -->|"Visible >= 1"| Alarm["CloudWatch Alarm\nFailedJobs"]
    SQS -->|"Long Poll + 40s Heartbeat"| Server

    Server -->|"ConsistentRead + TTL expires"| DDB[("Amazon DynamoDB\nSession Hashes & Job Tracking")]
    Server -->|"Workspace Snapshots & Diffs"| S3[("Amazon S3\nAES-256 · jobs/ 1d · Bucket 35d")]
    WorkerTask -->|"Presigned Input / Output"| S3
    TermTask -->|"Presigned .keys / .out Deltas"| S3

    Server -->|"IAM SigV4 Bedrock Mantle"| Bedrock["Amazon Bedrock\nopenai.gpt-oss-20b & 120b"]
    Server -->|"Speech Prompt MP3"| Polly["Amazon Polly\nJoanna Voice"]
    Server -->|"Streams & PutMetricData"| CW["Amazon CloudWatch\n/ecs/redbox-judge-server + Redbox/Agent"]

    subgraph CostGuard["Cost Circuit Breaker (us-east-1)"]
        Budget["AWS Budgets: RedboxJudges100\n$100/mo Monthly Spend Before Credits"] -->|"ACTUAL > 100%"| SNS["Amazon SNS\nredbox-judge-budget-shutdown"]
        SNS --> Lambda["AWS Lambda\nRedboxJudgeBudgetShutdown"]
    end

    Lambda -.->|"Throttle Stage = 0"| APIGW
    Lambda -.->|"DesiredCount = 0 & StopTasks"| Server
```

---

## HLD 3 — Autonomous Coding Agent Architecture

Inside [`server/coding.mjs`](server/coding.mjs), [`server/decisions.mjs`](server/decisions.mjs), [`server/mantle.mjs`](server/mantle.mjs), and [`server/workspace.mjs`](server/workspace.mjs), user requests flow through a deterministic, safety-bounded planning and execution engine:

```mermaid
flowchart TB
    Prompt["Developer Prompt\nchat · answer · /pr · /push · /test"] --> Intent["intent() Parser\nClassify mode: edit | push | pr | test"]
    Intent --> Rebase["continueFromPush()\nAdvance base SHA if previous branch was pushed"]
    Rebase --> Decide{"decisionFor()\nAmbiguous Auth or Payment?"}

    Decide -->|"Yes (Choice Needed)"| Suspend["Save Pending Decision + Push Alert\nAgentHub CallScreen / Spoken Reply"]
    Suspend -->|"Developer Choice"| Rebase

    Decide -->|"No (Clear Goal)"| Preload["rank(paths, goal)\nFilter protected files (.env, .git, keys, workflows)\nAuto-load manifest / single source file"]
    Preload --> Route["routeModels()\nSimple ─▶ gpt-oss-20b\nAuth / Refactor / Retry / Failure ─▶ gpt-oss-120b"]

    Route --> Infer["infer() + extractStep()\nBedrock Mantle JSON Extraction\n429 / Daily Quota Cooldown Failover"]
    Infer --> Step{"Step Action\n(max 28 steps)"}

    Step -->|"search"| Search["Ranked Path Lookup\nTop 80 Safe Candidates"]
    Step -->|"grep"| Grep["Parallel Content Search\n15-File Concurrent Batches"]
    Step -->|"read"| Read["Parallel File Reader\nUp to 4 Files × 24K Chars/Chunk"]
    Step -->|"edit"| Edit["applyUniqueEdit()\nExact ─▶ LF Normalized ─▶ Line-Trimmed Patch\nPreserves Original CRLF / LF"]
    Step -->|"done"| Gate{"Changes or Verify Needed?"}

    Search --> LoopCheck{"Stalled / Syntax Error?"}
    Grep --> LoopCheck
    Read --> LoopCheck
    Edit --> LoopCheck

    LoopCheck -->|"Recovery under 2"| Route
    LoopCheck -->|"Max Retries Hit"| Pause["Save Partial Edits in Review\nReport Exact Blocker"]

    Gate -->|"Code / Tests Present"| FargateTest["Execute Test Command in AWS Fargate\nnpm test / tsc / pytest"]
    Gate -->|"Docs / Simple Non-Node"| Complete["Mark Complete & Return Summary"]
    FargateTest -->|"Exit != 0 (runs under 3)"| Route
    FargateTest -->|"Exit == 0"| PublishCheck{"Mode == push or pr?"}
    Complete --> PublishCheck

    PublishCheck -->|"edit / test"| ReviewReady["Edits Ready in Review Tab"]
    PublishCheck -->|"push / pr"| GitPub["GitHub Trees & Commits API\nNew Branch redbox/id-version + Draft PR"]
```

- **Optimistic Version Locking:** Every mutation verifies `req.body.version === w.version` (`409 Conflict` on stale writes) alongside an in-memory per-workspace mutex (`locks`).
- **Stall & Format Recovery:** Repeated identical non-progress tool outputs trigger corrective hints (up to 2 recoveries) before cleanly pausing with partial edits preserved in **Review**.
- **Branch Continuity:** Publishing creates a new `redbox/<id>-<version>` branch and Draft PR (`draft: true`); subsequent edits advance `w.base` / `w.tree` automatically from the pushed commit so follow-up pushes stack cleanly without mutating `main`.

---

## UML Sequence Diagram — Agent Call & Execution Flow

This UML sequence diagram traces the full developer-in-the-loop workflow from initial ambiguous prompt through voice-activated Agent Call resumption, Bedrock code generation, Fargate verification, and S3 diff persistence:

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant App as Redbox Mobile (Expo)
    participant GW as API Gateway + Express Backend
    participant DDB as DynamoDB & S3
    participant Call as CallScreen & Notifications
    participant Polly as Amazon Polly / Speech
    participant SQS as Amazon SQS Worker
    participant Bedrock as Amazon Bedrock (20B/120B)
    participant Fargate as AWS Fargate Sandbox
    participant GH as GitHub REST API

    Dev->>App: Send prompt ("Implement authentication")
    App->>GW: POST /auth/workspace (action: chat, version)
    GW->>GW: decisionFor() detects unspecified auth provider
    GW->>DDB: Persist pending job + decision choices in S3/DynamoDB
    GW-->>App: 200 OK (decision.question + choices)

    alt App in Background / Minimized
        App->>Call: Trigger high-priority alert (redcall.wav)
    end
    Dev->>Call: Tap Answer / Open Call Screen
    Call->>Polly: Request spoken decision prompt (or local TTS)
    Polly-->>Call: Audio stream reads question & choices

    alt Hands-Free Voice Reply
        Dev-->>Call: Speak "Google OAuth"
        Call->>Call: expo-speech-recognition + spokenChoice()
    else Touch Reply
        Dev->>Call: Tap "Google OAuth"
    end

    App->>GW: POST /auth/workspace (action: answer, choice)
    GW->>DDB: Record choice + clear pending decision (version++)
    GW->>SQS: SigV4 POST /jobs (enqueue jobId)
    GW-->>App: 200 OK (pending: true)

    loop Async Worker & Status Polling
        SQS->>GW: Deliver jobId (40s heartbeat extends 120s visibility)
        GW->>Bedrock: routeModels() + infer() coding actions
        Bedrock-->>GW: Return search / grep / read / edit JSON steps
        GW->>GH: Fetch missing source blobs (cached by SHA)
        GW->>DDB: Save updated S3 diff overlay
        App->>GW: Poll continue / activity phase
        GW-->>App: Progress timeline snapshot
    end

    GW->>Bedrock: Model returns {"action": "done", ...}
    GW->>Fargate: RunTask sandbox test execution (tarball + overlay)
    Fargate-->>GW: Test exit code 0 + stdout/stderr
    GW->>DDB: Store completion history & worked timeline
    App-->>Dev: Render diff patches in Review (ready for Draft PR)
```

---

## AWS Services Deep Dive

| AWS Service | Stack / Module | Configuration & Engineering Rationale |
| :--- | :--- | :--- |
| **Amazon Bedrock** | [`server/mantle.mjs`](server/mantle.mjs), [`server/coding.mjs`](server/coding.mjs) | Signs requests with IAM `@smithy/signature-v4` (`service: 'bedrock'`) to `bedrock-mantle.us-east-2.api.aws`; escalates complex keywords, retries, and test failures from `openai.gpt-oss-20b` to `openai.gpt-oss-120b`. |
| **ECS Fargate** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`server/fargate.mjs`](server/fargate.mjs) | Hosted API runs `512 CPU / 1024 MB` with HTTP health checks; sandbox tests (`timeout 180`) and interactive shells (`timeout 1800`) run `256 CPU / 512 MB` non-root containers (`User: 1000:1000`, `CapDrop: ALL`). |
| **API Gateway v2** | [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/services.yaml`](infra/services.yaml) | Public judge HTTP API (`yvph9glr56`) throttled at `25 RPS / 50 burst` forwarding source IP via `x-redbox-source`; separate IAM-authorized `/jobs` HTTP API (`4tsawb27og`) invokes SQS directly with zero application compute. |
| **AWS Cloud Map** | [`infra/judge-api.yaml`](infra/judge-api.yaml) | `PrivateDnsNamespace` (`redbox-review.internal`) with `SRV` records (`TTL: 15s`, `MULTIVALUE`) dynamically maps healthy ECS task IPs and port `8190` for API Gateway VPC Link. |
| **Amazon SQS + DLQ** | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) | SSE-encrypted `Jobs` queue (`120s` visibility, `3` max receives → `DeadLetters` 24h retention) decouples long-running Bedrock + Fargate orchestration from mobile HTTP turns. |
| **Amazon DynamoDB** | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) | Single `PAY_PER_REQUEST` table with `ConsistentRead: true` and TTL `expires` storing SHA-256 session keys (`session#<hash>`), workspace pointers, and job status (`queued` → `running` → `decision`/`complete`/`failed`). |
| **Amazon S3** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml) | Encrypted (`AES256`, public access blocked) storage for workspace states, tarball caches, presigned job IO (`jobs/` auto-expires in `1` day), and 35-day auto-purge lifecycle. |
| **Amazon Polly** | [`server/workspace.mjs`](server/workspace.mjs) | `SynthesizeSpeechCommand` (`VoiceId: Joanna`, MP3) with in-memory prompt caching for voice decision calls. |
| **CloudWatch** | [`infra/services.yaml`](infra/services.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml) | Streams container logs to `/ecs/redbox-judge-server` (7-day retention), records `Redbox/Agent` (`JobsCompleted`, `JobsFailed`, `JobDuration`, `WorkerHealthCheck`) metrics, and triggers `FailedJobs` alarm on DLQ messages `>= 1`. |
| **AWS Budgets + SNS + Lambda** | [`infra/judge-shutdown.yaml`](infra/judge-shutdown.yaml), [`infra/judge-budget.json`](infra/judge-budget.json) | `RedboxJudges100` monitors monthly spend before credits; crossing `$100` notifies SNS in `us-east-1`, invoking `RedboxJudgeBudgetShutdown` Lambda to shut down ONLY Redbox judge ECS tasks & API throttling. |

---

## Security, Isolation & Cost Governance

| Layer | Implemented Guardrails |
| :--- | :--- |
| **Client Binary** | `.easignore` excludes `.env*`, `.redbox/`, keystores, logs, and backend files; non-web judge clients enforce `https://` API URL validation (`src/lib/github.ts`). |
| **Authentication & Sessions** | `X-Redbox: 1` header check + strict Origin validation (`server/server.mjs`), 1h in-memory GitHub token expiry, SHA-256 hashed DynamoDB session records (`session#<hash>`), and timing-safe SHA-256 invite verification (`server/judge.mjs`). |
| **Filesystem & Repository Safety** | Rejects `..`, null bytes, `.git`, `.env*`, `.github/workflows/*`, private keys, binaries, and files `> 200 KB`; Fargate staging explicitly walks components and blocks symlinks (`Symlink blocked`). |
| **Container Sandboxing** | Worker & interactive Fargate tasks drop all Linux capabilities (`CapDrop: ALL`), execute as non-root `1000:1000`, enforce `timeout 180`/`1800`, and restrict egress via `sg-0fb1d3fbfa3783ef0` to outbound TCP `443` only. |
| **Abuse & Cost Limits** | Invite brute-force throttling (`25` tries / 10 min / IP), 30-day review window expiry (`410`), per-GitHub-account 24h quotas (`20` agent / `4` compute / `10` voice + `8x` global caps), API Gateway rate limiting (`25 RPS`), and automated `$100` monthly budget shutdown (`infra/judge-shutdown.yaml`). |

---

## Repository Structure

```text
RED_BOX/
├── src/
│   ├── app/                  # Expo Router screens (_layout.tsx, index.tsx, new-workspace.tsx, workspace.tsx)
│   ├── components/           # Mobile UI screens & feature modules (App, Studio, Shell, AgentHub, Profile, Connect, Invite, Home, Workspaces, etc.)
│   ├── lib/                  # API client + timeout/error guards (github.ts), Zustand store (demo.ts), voice choice matcher (spoken.ts)
│   └── styles/               # Web focus & scrollbar styles (fields.css, css.d.ts)
├── server/                   # Express API server, Bedrock Mantle agent loop, Fargate runner, SQS/DynamoDB worker, judge controls & terminal.html
├── tests/                    # 6 Node test suites (*.test.mjs) + AWS live integration/probe scripts (services-check.mjs, worker-health.mjs)
├── infra/                    # CloudFormation stacks (cloud, services, judge-api, judge-runtime, judge-shutdown), judge-budget.json & services.ps1
├── scripts/                  # Android USB build helper scripts (android-dev.ps1, short-path.gradle)
├── docs/                     # AWS architecture diagrams (.png, .svg, .pdf, .html) and AWS-SERVICES.md
├── assets/                   # App icons, splash screen, onboarding & workspace illustrations, redcall.wav notification ringtone
├── public/                   # Web service worker (call-worker.js)
├── releases/                 # Local signed APK drop folder (git-ignored via *.apk)
├── app.json / eas.json       # Expo SDK 58 config & EAS Build profiles
└── package.json              # Scripts (start, android, preview, test, lint) & dependencies
```

---

## Judge Evaluation & Local Setup

### Judge Evaluation (Android APK)
1. Download and install the APK: [**Redbox v1.0.0 APK (Google Drive)**](https://drive.google.com/file/d/18buQsaex4d5HA6CQKmc8KCK0XE7bYBds/view?usp=sharing) *(or [EAS Mirror](https://expo.dev/artifacts/eas/hr52egctcefNdzL6-5xVzhhIskckgqc-EnXgk2C0seQ.apk); uninstall any prior debug build of `app.redbox.mobile` first)*.
2. Complete the one-time onboarding slides (**Skip** or **Get Started**), tap **Continue with GitHub**, and enter the **private invite code** from the submission.
3. Copy the GitHub Device Flow code, tap **Open GitHub** to approve, return to Redbox, and tap **Manage GitHub repository access** (under **New Workspace**) to install **Redbox-Nexorax** on a **disposable repository** with an initial commit, then tap **Refresh** and **Create Workspace**.
4. Test **Ask Redbox Agent** (try *"Implement authentication"* to trigger an interactive Agent Call, or *"/pr Add a README badge"* to inspect diffs & Draft PRs), **Terminal** (AWS Fargate Bash shell), and **Profile → Daily Review Quotas**.

### Local Developer Setup
```bash
# 1. Install dependencies
npm ci

# 2. Copy .env.example to .env.local and fill GitHub App + AWS variables
cp .env.example .env.local

# 3. Start backend API & AWS SQS worker (or local inline mode if SQS vars omitted)
npm run preview

# 4. Launch Expo Metro dev server
npx expo start
```

### Automated Checks & AWS Verification
```bash
npx tsc --noEmit        # TypeScript strict verification
npx expo lint           # Expo + React 19 Compiler ESLint rules
npm test                # Run all 16 unit tests (server, coding, decisions, sync, services, workspace, judge)
```

For isolated AWS SQS + DynamoDB stack deployment and live probe verification (`tests/services-check.mjs` and `tests/worker-health.mjs`), see [`docs/AWS-SERVICES.md`](docs/AWS-SERVICES.md) and [`infra/services.ps1`](infra/services.ps1).

---

## License

This project is open source under the [MIT License](LICENSE).
