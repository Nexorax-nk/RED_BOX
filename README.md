<div align="center">

<img src="assets/redbox-icon.png" width="92" alt="Redbox Logo" />

<h1>Redbox — Autonomous Cloud Coding Agent in Your Pocket</h1>

<p><b>Your dev environment in the cloud. Code, debug, answer agent calls, run sandboxed tests, and open GitHub PRs right from your phone — powered by AWS.</b></p>

<p>
<a href="#high-level-architecture"><img src="https://img.shields.io/badge/AWS_Cloud--Native-Bedrock_%2B_Fargate-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" alt="AWS Cloud-Native"/></a>
<a href="#core-features"><img src="https://img.shields.io/badge/Mobile-React_Native_0.88_%C2%B7_Expo_58-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native"/></a>
<a href="#demo-video"><img src="https://img.shields.io/badge/Demo_Video-Watch_Walkthrough-DC2626?style=for-the-badge&logo=youtube&logoColor=white" alt="Demo Video"/></a>
<a href="#license"><img src="https://img.shields.io/badge/License-MIT-0D9488?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License"/></a>
</p>

<p>
<img src="https://img.shields.io/badge/AI_Models-Amazon_Bedrock_gpt--oss--20b_%7C_120b-1E293B?style=flat-square&logo=amazonaws&logoColor=FF9900" alt="Amazon Bedrock"/>
<img src="https://img.shields.io/badge/Compute-ECS_Fargate_Sandboxes-1E293B?style=flat-square&logo=amazonecs&logoColor=38BDF8" alt="ECS Fargate"/>
<img src="https://img.shields.io/badge/Orchestration-API_Gateway_%2B_SQS_%2B_DynamoDB-1E293B?style=flat-square&logo=amazondynamodb&logoColor=34D399" alt="AWS Serverless Dispatch"/>
<img src="https://img.shields.io/badge/Storage_%26_Voice-Amazon_S3_%2B_Polly_%2B_CloudWatch-1E293B?style=flat-square&logo=amazons3&logoColor=F87171" alt="Amazon S3 & Polly"/>
</p>

<table>
<tr>
<td align="center" valign="middle">
<a href="docs/Redbox-Final-Architecture.pdf">
<img src="docs/Redbox-Final-Architecture.png" alt="Redbox AWS High-Level Architecture" width="560" />
</a>
<br/>
<sub><b>AWS Production Architecture Blueprint</b> · <a href="docs/Redbox-Final-Architecture.pdf">Open Interactive PDF</a> · <a href="docs/AWS-SERVICES.md">Service Docs</a></sub>
</td>
<td align="center" valign="middle">
<img src="assets/redbox.png" alt="Redbox Mobile App Brand & Launch Screen" width="146" />
<br/>
<sub><b>Redbox Mobile IDE</b></sub>
</td>
</tr>
</table>

</div>

---

## Quick Links & Evaluation Access

| Resource | Link / Identifier | Notes |
| :--- | :--- | :--- |
| **Android Installable APK (`v1.0.0`, build `2`)** | [**Download Redbox APK**](https://expo.dev/artifacts/eas/hr52egctcefNdzL6-5xVzhhIskckgqc-EnXgk2C0seQ.apk) | Ready-to-install Android build with live Profile quota tracking (`app.redbox.mobile`) |
| **Judge Invite Gate** | *Provided privately in hackathon submission* | SHA-256 verified on ECS (`403` invalid, per-user daily quotas enforced, valid through **Jan 20, 2027**) |
| **Hosted HTTPS Backend** | `https://yvph9glr56.execute-api.us-east-2.amazonaws.com` | Public API Gateway v2 → VPC Link → Cloud Map SRV → ECS Fargate (`us-east-2`) |
| **Demo Video (YouTube)** | *Add YouTube walkthrough URL once published* | Replace in the [Demo Video](#demo-video) section below |
| **Architecture Diagrams** | [`docs/Redbox-Final-Architecture.pdf`](docs/Redbox-Final-Architecture.pdf) | Full visual routing, security boundaries, and AWS stack diagram |
| **License** | [MIT License](LICENSE) | Open-source under MIT |

---

## Table of Contents

1. [Demo Video](#demo-video)
2. [Core Features](#core-features)
3. [High-Level Architecture](#high-level-architecture)
4. [AWS Integration Deep Dive](#aws-integration-deep-dive)
5. [Autonomous Coding Agent Pipeline](#autonomous-coding-agent-pipeline)
6. [Security, Isolation & Cost Guardrails](#security-isolation--cost-guardrails)
7. [Repository Structure](#repository-structure)
8. [Local Setup & Verification](#local-setup--verification)
9. [License](#license)

---

## Demo Video

> **YouTube Walkthrough:** Add your Redbox demo video link below when ready (for example `https://youtu.be/YOUR_VIDEO_ID`).
<!--
<div align="center">
  <a href="https://youtu.be/YOUR_VIDEO_ID">
    <img src="https://img.youtube.com/vi/YOUR_VIDEO_ID/maxresdefault.jpg" alt="Redbox Demo Walkthrough" width="640" />
  </a>
</div>
-->

---

## Core Features

| Feature | How It Works in Redbox |
| :--- | :--- |
| **Mobile-First Cloud IDE** | Full Expo / React Native (`0.88`) Android & Web app with one-time onboarding (`Preloader` → `Introduction` persisted in `SecureStore`), Dark/Light/System themes, and fast diff/file browsing (`Studio.tsx`). |
| **Scoped GitHub Integration** | GitHub App Device Flow (`server/server.mjs`) grants repository-scoped tokens kept only in server memory (1-hour TTL) — never shipped to or stored in the mobile APK. |
| **Autonomous Coding Agent** | Multi-step planner (`server/coding.mjs`) with intent detection (`/pr`, `/push`, `/test`, or natural language), ranked search, `grep`, concurrent 4-file `read`, CRLF-safe unique `edit` patches, and automated verification. |
| **Smart Model Escalation** | Routes fast tasks to `openai.gpt-oss-20b` on Amazon Bedrock Mantle and automatically escalates complex multi-file, auth, refactor, retry, or test-failure tasks to `openai.gpt-oss-120b`. |
| **Interactive Decision Calls** | When requirements are ambiguous (`server/decisions.mjs`, e.g., auth method or test-mode payment provider), the agent pauses safely, schedules an **Expo notification**, opens a full-screen **Call Screen** (`AgentHub.tsx`), speaks choices via **Amazon Polly** / speech synthesis, and accepts **voice input** (`spoken.ts`). |
| **Live Fargate Bash Terminal** | Embedded `xterm.js` shell (`Shell.tsx` + `server/terminal.html`) backed by an interactive ECS Fargate container (`timeout 1800`, 5-min idle guard) with bidirectional S3 workspace diff sync (`server/sync.mjs`). |
| **Safe Draft PR Workflow** | Inspect line-by-line unified diffs in **Review**, discard individual file edits, and publish isolated `redbox/<id>-<version>` branches as **GitHub Draft PRs** without touching `main`. |
| **Live Per-Account Quota Dashboard** | **Profile → Daily Review Quotas** queries `POST /auth/usage` to show real-time remaining daily agent runs (`20`), Fargate compute/terminal runs (`4`), and Polly voice prompts (`10`) per GitHub account. |

---

## High-Level Architecture

```mermaid
flowchart LR
    Phone["Redbox Mobile App\n(Expo 58 / RN 0.88)"] -->|"HTTPS + X-Redbox + Invite/Session"| APIGW["API Gateway v2\n(yvph9glr56 · Throttled)"]
    APIGW -->|"VPC Link"| CM["AWS Cloud Map\n(PrivateDnsNamespace · SRV :8190)"]
    CM --> Server["ECS Fargate Server\n(server/preview.mjs · us-east-2)"]

    Server -->|"OAuth / Repos / Tarballs / Draft PRs"| GitHub["GitHub API & App\n(Redbox-Nexorax)"]
    Server -->|"Snapshots & Edits"| S3["Amazon S3\n(AES-256 · 35d Purge)"]
    Server -->|"Chat / Escalation"| Bedrock["Amazon Bedrock Mantle\n(gpt-oss-20b / 120b)"]
    Server -->|"Voice Prompts"| Polly["Amazon Polly\n(Joanna MP3)"]

    Server -->|"SigV4 POST /jobs"| JobsGW["API Gateway IAM Dispatch\n(4tsawb27og)"]
    JobsGW --> SQS["Amazon SQS + DLQ\n(3x Delivery + 120s Heartbeat)"]
    SQS -->|"Long Poll Worker"| Server
    Server -->|"Session & Job State (TTL)"| DDB["Amazon DynamoDB\n(ConsistentRead + TTL)"]
    Server -->|"Task Metrics"| CW["CloudWatch Metrics\n& DLQ Alarm"]

    Server -->|"RunTask (Worker / Bash)"| Sandbox["ECS Fargate Sandboxes\n(node:22-bookworm-slim · Non-Root)"]
    Sandbox -->|"Presigned PUT/GET"| S3

    Budget["AWS Budgets ($100)\n(RedboxJudges100 · us-east-1)"] -->|"Actual > 100%"| SNS["Amazon SNS"]
    SNS -->|"Trigger"| Lambda["Shutdown Lambda\n(RedboxJudgeBudgetShutdown)"]
    Lambda -.->|"Throttle 0 + Stop ECS"| APIGW
    Lambda -.->|"DesiredCount = 0"| Server
```

### End-to-End Request Routing
1. **Ingress & Discovery:** Client requests hit API Gateway v2 (`yvph9glr56`) over HTTPS with `X-Redbox: 1`, pass through a VPC Link, and resolve healthy ECS backend tasks via Cloud Map `SRV` records (`redbox-review.internal`).
2. **Async Agent Execution:** Agent tasks (`chat` / `answer`) persist a queued state in S3 and DynamoDB, then send a SigV4-signed `POST /jobs` request to the IAM-protected dispatch gateway (`4tsawb27og`), enqueuing the job ID in SQS while mobile polls lightweight status updates (`continue` / `activity`).
3. **Ephemeral Sandbox Compute:** Test runs and interactive Bash terminals spin up isolated Fargate containers pulling a repo tarball + S3 workspace overlay via short-lived S3 presigned URLs, returning exit codes, terminal output, and edited file deltas back to the workspace state.

---

## AWS Integration Deep Dive

Redbox spans four cleanly separated CloudFormation stacks (`infra/`) across **11 AWS services**:

| AWS Service | Role in Redbox | Implementation Reference |
| :--- | :--- | :--- |
| **Amazon Bedrock (Mantle / Runtime)** | Autonomous agent reasoning, code editing, and 20B → 120B complexity/retry routing with cooldown failover | [`server/mantle.mjs`](server/mantle.mjs), [`server/coding.mjs`](server/coding.mjs), [`server/workspace.mjs`](server/workspace.mjs) |
| **Amazon ECS (AWS Fargate)** | Runs both the hosted backend service (`512` CPU / `1024` MB) and isolated sandbox containers (`256` CPU / `512` MB, `CapDrop: ALL`, user `1000:1000`) | [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`infra/cloud.yaml`](infra/cloud.yaml), [`server/fargate.mjs`](server/fargate.mjs) |
| **Amazon API Gateway v2** | Public HTTPS judge ingress (`yvph9glr56`, burst `50`, rate `25/s`) + IAM-signed SQS job dispatch gateway (`4tsawb27og`, `POST /jobs`) | [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/services.yaml`](infra/services.yaml) |
| **AWS Cloud Map** | `PrivateDnsNamespace` (`redbox-review.internal`) with dynamic `SRV` records registering task IPs + port `8190` behind VPC Link | [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml) |
| **Amazon SQS (+ DLQ)** | SSE-managed job queue with `120s` visibility timeout, periodic lease heartbeats, max `3` receives, and a dead-letter queue | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) |
| **Amazon DynamoDB** | `PAY_PER_REQUEST` single-table store with `ConsistentRead: true` and TTL `expires` for SHA-256 hashed session keys and job/decision state | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) |
| **Amazon S3** | Authoritative encrypted (`AES256`) store for workspace snapshots, pending diffs, Fargate job IO via presigned URLs, and lifecycle auto-purge | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml), [`server/workspace.mjs`](server/workspace.mjs) |
| **Amazon Polly** | Synthesizes spoken MP3 audio prompts (`Joanna`) for incoming agent decision calls | [`server/workspace.mjs`](server/workspace.mjs) |
| **Amazon CloudWatch** | Container logs (`/ecs/redbox-judge-server`), `Redbox/Agent` operational metrics (`JobsCompleted`, `JobsFailed`, `JobDuration`), and SQS DLQ alarm | [`infra/services.yaml`](infra/services.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml) |
| **AWS Budgets + SNS + Lambda** | Monitors `RedboxJudges100` (`$100/mo` spend before credits); publishes to SNS (`us-east-1`) to trigger `RedboxJudgeBudgetShutdown` Lambda | [`infra/judge-budget.json`](infra/judge-budget.json), [`infra/judge-shutdown.yaml`](infra/judge-shutdown.yaml) |
| **AWS IAM** | Scoped execution, task, API Gateway enqueue-only, and budget-shutdown roles following least privilege | [`infra/*.yaml`](infra) |

---

## Autonomous Coding Agent Pipeline

1. **Pre-Flight Check & Decision Detection:** `intent()` classifies `/pr`, `/push`, `/test`, or edit goals; `decisions.mjs` checks if user clarification is needed (e.g., Auth method or payment gateway) and triggers a Decision Card / Call if ambiguous.
2. **File Ranking & Safe Inspection:** `rank()` prioritizes query keywords and entry points while blocking `.env*`, `.git`, `.github/workflows`, keys, and `node_modules`. Multi-file `read` fetches up to 4 files concurrently.
3. **Structured Step Loop & Edits:** `coding.mjs` extracts strict JSON actions (`search`, `grep`, `read`, `edit`, `done`), applies exact/line-trimmed/CRLF-preserving edits via `applyUniqueEdit`, and detects repeated no-op steps (`recoveries` limit) cleanly.
4. **Automated Sandbox Verification:** Before completing edits, `workspace.mjs` inspects manifests (`package.json`, `tsconfig.json`, Python tests) and runs repo tests inside ephemeral ECS Fargate containers (`execute()`), blocking publication if tests fail.

---

## Security, Isolation & Cost Guardrails

- **Zero Secrets in APK / Client:** `.easignore` excludes `.env*`, keystores, `.redbox/`, and server scripts; GitHub OAuth tokens remain in server RAM (`1h` max TTL) with SHA-256 hashed session references in DynamoDB.
- **Sandbox & Path Protections:** Workspace and sync layers validate against path traversal (`..`), symlinks, null bytes, oversized binaries (`> 200 KB`), and `.github/workflows` edits; ECS workers drop all Linux capabilities (`CapDrop: ALL`), run as non-root UID `1000`, and restrict egress to outbound HTTPS (`443`) only.
- **Judge Rate & Quota Controls (`server/judge.mjs`):** Timing-safe SHA-256 invite gate (25 attempts/10 min/IP), 30-day review expiry (`410` after cutoff), and isolated 24h quotas per GitHub account (`20` agent runs, `4` compute/terminal starts, `10` Polly voice prompts).
- **Automated `$100` Budget Kill-Switch (`infra/judge-shutdown.yaml`):** When `RedboxJudges100` actual monthly spend exceeds `$100` (before credits), SNS invokes `RedboxJudgeBudgetShutdown` Lambda to throttle API Gateway (`yvph9glr56`) to `0`, scale `redbox-judge-server` to `0`, and stop running ECS tasks in `redbox-judge-api-Cluster-piOGCu0bPx0O` without touching unrelated AWS resources.

---

## Repository Structure

```text
.
├── src/
│   ├── app/                  # Expo Router screens (_layout, index, new-workspace, workspace)
│   ├── components/           # Screen & UI modules (App, Preloader, Connect, Invite, Home, Workspaces, Agents, AgentHub, Profile, Studio, Shell, GithubFiles, ChatArt, Surface)
│   ├── lib/                  # API client (github.ts), Zustand store (demo.ts), speech choice parser (spoken.ts)
│   └── styles/               # Web stylesheet and CSS type declarations
├── server/                   # Express backend, judge controls, Bedrock agent, Fargate & SQS workers, terminal.html
├── tests/                    # Unit tests (*.test.mjs) and AWS integration probes (services-check.mjs, worker-health.mjs)
├── infra/                    # AWS CloudFormation templates (cloud, services, judge-*), budget JSON & deploy scripts
├── scripts/                  # Local Android build helper scripts (android-dev.ps1, short-path.gradle)
├── docs/                     # AWS architecture diagrams & service operations guide
├── assets/                   # Launcher icons, onboarding art & notification audio
├── public/                   # Web notification service worker
├── releases/                 # Local APK directory (git-ignored)
├── app.json / eas.json       # Expo & EAS Build configuration
└── package.json              # Scripts & dependencies
```

---

## Local Setup & Verification

1. **Install dependencies:**
   ```bash
   npm ci
   ```
2. **Configure `.env.local`** from `.env.example` (`GITHUB_CLIENT_ID`, `GITHUB_APP_SLUG`, and optional AWS resource variables).
3. **Start the backend API server:**
   ```bash
   npm run preview
   ```
4. **Start Expo:**
   ```bash
   npx expo start
   ```
5. **Run all verification checks:**
   ```bash
   npx tsc --noEmit        # TypeScript strict check
   npx expo lint           # ESLint / Expo + React Compiler lint
   npm test                # Run all backend & agent unit tests (16/16)
   ```

To deploy/verify the isolated SQS + DynamoDB dispatch stack locally, see [`docs/AWS-SERVICES.md`](docs/AWS-SERVICES.md) and [`infra/services.ps1`](infra/services.ps1).

---

## License

This project is open source under the [MIT License](LICENSE).
