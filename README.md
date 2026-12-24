<div align="center">

<img src="assets/redbox-icon.png" width="88" alt="Redbox Logo" />

<h1>Redbox — Mobile First Agentic Cloud Development Workspace</h1>

<p><b>Code anywhere. Ship cleanly — an autonomous AI engineering companion that even calls you, powered by AWS.</b></p>

<p>
<a href="#-hld-1--complete-system-architecture"><img src="https://img.shields.io/badge/AWS_Cloud--Native-16_AWS_Services_%C2%B7_5_CFN_Stacks-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" alt="AWS Cloud-Native"/></a>
<a href="#-core-features"><img src="https://img.shields.io/badge/Mobile-React_Native_0.88_%C2%B7_Expo_58-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native"/></a>
<a href="#-demo-video"><img src="https://img.shields.io/badge/Demo_Video-Watch_Walkthrough-DC2626?style=for-the-badge&logo=youtube&logoColor=white" alt="Demo Video"/></a>
<a href="#-open-source-license"><img src="https://img.shields.io/badge/License-MIT-0D9488?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License"/></a>
</p>

<p>
<img src="https://img.shields.io/badge/Amazon_Bedrock-gpt--oss--20b_%E2%86%92_120b-1E293B?style=flat-square&logo=amazonaws&logoColor=FF9900" alt="Amazon Bedrock"/>
<img src="https://img.shields.io/badge/Compute_%26_Network-ECS_%C2%B7_Fargate_%C2%B7_VPC_%C2%B7_Security_Groups_%C2%B7_IAM-1E293B?style=flat-square&logo=amazonecs&logoColor=38BDF8" alt="ECS Fargate VPC IAM Security Groups"/>
<img src="https://img.shields.io/badge/Routing_%26_Async-API_Gateway_%C2%B7_Cloud_Map_%C2%B7_SQS_%C2%B7_DynamoDB-1E293B?style=flat-square&logo=amazondynamodb&logoColor=34D399" alt="API Gateway Cloud Map SQS DynamoDB"/>
<img src="https://img.shields.io/badge/Storage,_Voice_%26_Ops-S3_%C2%B7_Polly_%C2%B7_CloudWatch_%C2%B7_Budgets_%C2%B7_SNS_%C2%B7_Lambda-1E293B?style=flat-square&logo=amazons3&logoColor=F87171" alt="S3 Polly CloudWatch Budgets SNS Lambda"/>
</p>

</div>

---

## 🌐 Quick Links & Project Overview

| Resource | Link / Value | Description |
| :--- | :--- | :--- |
| **Android Standalone APK (`v1.0.0`, build `2`)** | [**Download Redbox-v1.0.0.apk (Google Drive)**](https://drive.google.com/file/d/18buQsaex4d5HA6CQKmc8KCK0XE7bYBds/view?usp=sharing) · [EAS Mirror](https://expo.dev/artifacts/eas/hr52egctcefNdzL6-5xVzhhIskckgqc-EnXgk2C0seQ.apk) | Ready-to-install signed Android release APK (`app.redbox.mobile`) for judge evaluation |
| **Private Judge Invite Code** | *Shared privately in hackathon submission* | 16-char timing-safe SHA-256 invite gate (`server/judge.mjs`) with 30-day review window (**until Jan 20, 2027**) |
| **Live AWS Cloud Endpoint** | `https://yvph9glr56.execute-api.us-east-2.amazonaws.com` | Public HTTPS API Gateway v2 → Private VPC Link → Cloud Map SRV → ECS Fargate (`us-east-2`) |
| **Demo Video (YouTube)** | [**Watch Walkthrough on YouTube (`youtu.be/GiBa6LxrmA4`)**](https://youtu.be/GiBa6LxrmA4) | End-to-end walkthrough of autonomous coding, Agent Calls, Fargate shell & Draft PRs |
| **Architecture Blueprint** | [`docs/Redbox-Final-Architecture.pdf`](docs/Redbox-Final-Architecture.pdf) · [`AWS-SERVICES.md`](docs/AWS-SERVICES.md) | Visual cloud system blueprint and CloudFormation deployment operations guide |
| **Source Repository** | [https://github.com/Nexorax-nk/RED_BOX](https://github.com/Nexorax-nk/RED_BOX) | Full source code for the Expo mobile app, Node/Express cloud orchestrator, AWS IaC & tests |
| **Open Source License** | [MIT License](LICENSE) | Visible at the top of this repository |
| **Android Package** | `app.redbox.mobile` | Android 8.0+ built with **Expo 58**, **React Native 0.88.2**, **React 19.3** & **TypeScript 6.0** |

---

## 📋 Table of Contents

1. [💡 Inspiration](#-inspiration)
2. [✨ Solution Overview](#-solution-overview)
3. [📱 App Showcase](#-app-showcase)
4. [🚀 Core Features](#-core-features)
5. [🧱 HLD 1 — Complete System Architecture](#-hld-1--complete-system-architecture)
6. [🔥 HLD 2 — AWS Cloud Infrastructure & Routing](#-hld-2--aws-cloud-infrastructure--routing)
7. [🤖 HLD 3 — Autonomous Coding Agent Architecture](#-hld-3--autonomous-coding-agent-architecture)
8. [🔄 UML Sequence Diagram — Agent Call & Execution Flow](#-uml-sequence-diagram--agent-call--execution-flow)
9. [⚡ AWS Services Deep Dive](#-aws-services-deep-dive)
10. [📊 Traditional Mobile Coding vs. Redbox Cloud Agent](#-traditional-mobile-coding-vs-redbox-cloud-agent)
11. [🔒 Security, Isolation & Cost Governance](#-security-isolation--cost-governance)
12. [📈 Verified Engineering Metrics](#-verified-engineering-metrics)
13. [🧪 Judge Testing Walkthrough](#-judge-testing-walkthrough)
14. [🎬 Demo Video](#-demo-video)
15. [📄 Open Source License](#-open-source-license)
16. [📂 Project Structure](#-project-structure)
17. [💻 Local Setup & Reproducibility](#-local-setup--reproducibility)

---

## 💡 Inspiration

Just imagine this: **you are travelling on a train, grabbing dinner with friends, or out for the weekend — and you don't have your laptop with you.**

Suddenly, your phone buzzes. A teammate messages *"Hey, the login flow broke on main — can you fix it before the demo?"* or you remember a feature you wanted to ship right away.

You pull out your phone, open GitHub or a regular AI chat app, and immediately run into a dead end:
- You can read a file or paste small snippets into a chat window, **but the AI cannot search your full repo, run tests, or give you a real terminal**.
- Your phone isn't meant to clone gigabytes of code or run Node/Python build tools locally.
- Even if a background coding bot starts working on your repo, the moment it hits a real question — *"Should authentication use Google OAuth, email/password, or both?"* — it either **guesses blindly** or **silently gets stuck** waiting for you to open a laptop dashboard hours later.
- And pasting API tokens into random mobile apps or letting an AI push straight to `main` is simply unsafe.

**That exact frustration inspired us to build Redbox.**

We asked ourselves: *What if your phone didn't need to run any heavy code at all — it only acted as a fast, intuitive remote control for a full engineering studio in AWS? And what if, whenever your AI coding agent needed a product decision, it literally **called your phone**, read the options out loud, listened to your answer, tested the fix in the cloud, and handed you a clean Draft Pull Request to review?*

---

## ✨ Solution Overview

**Redbox** turns your Android phone into a lightweight remote control for an isolated **AWS cloud engineering studio**.

Instead of cloning repositories or storing sensitive tokens on your phone, Redbox runs every coding task, automated test suite, and live Linux terminal inside dedicated AWS cloud infrastructure — keeping the mobile app responsive even on budget devices.

**Pick a GitHub repository, describe what you want built, answer a quick voice or tap call if the agent needs your input, inspect the diff, and ship a reviewed Draft PR — all without touching a laptop.**

### How Redbox Works End-to-End

- **Zero-Footprint Mobile Workspace:** Connect your GitHub account cleanly via scoped **GitHub App Device Flow** (`Redbox-Nexorax`). Repository snapshots and edit overlays live in encrypted **Amazon S3**, so your phone never clones gigabytes locally or ships API keys inside the APK.
- **Self-Escalating Coding Agent on `Amazon Bedrock`:** Redbox ranks files, searches symbols with parallel `grep`, reads file chunks, and applies line-ending-safe patches using **`openai.gpt-oss-20b`** for speed — automatically escalating to **`openai.gpt-oss-120b`** when tasks are complex or checks fail.
- **An Agent That Calls You Instead of Guessing:** Before writing code on ambiguous goals (such as authentication or payments), Redbox pauses safely, rings your phone with an incoming-call screen, speaks the choices aloud (**Amazon Polly** / device TTS), listens to your spoken reply or tap, and resumes immediately via **API Gateway → SQS → DynamoDB**.
- **Isolated Cloud Sandboxes & Safe Draft PRs:** Automated checks (`npm test`, `tsc`, `pytest`) and live **`xterm.js`** Bash sessions execute inside non-root **`AWS Fargate`** containers, and finished changes publish exclusively to a **new `redbox/<id>-<version>` Draft PR branch**.

---

## 📱 App Showcase

<div align="center">
  <img src="assets/onboarding.png" alt="Redbox Onboarding Flow — Cloud Dev Environment, AI Agents, and Real-Time Agent Calls" width="760" />
  <br />
  <sub><b>One-Time Onboarding Experience:</b> Cloud workspaces powered by AWS, autonomous AI agents, and real-time voice Agent Calls.</sub>
</div>

<br />

<table>
  <tr>
    <td align="center" width="25%">
      <img src="assets/redbox.png" alt="Redbox Launch Screen" width="180" />
      <br />
      <sub><b>Launch Screen</b><br/>Fast cold boot with one-time onboarding state</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/connect.png" alt="Connect GitHub and Try Demo Workspace" width="180" />
      <br />
      <sub><b>GitHub Connect &amp; Demo</b><br/>Device Flow sign-in or instant Demo Workspace</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/dashboard.png" alt="Redbox Home Dashboard" width="180" />
      <br />
      <sub><b>Home Dashboard</b><br/>Quick actions: Run Agent, Preview, Create PR, Agent Call</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/workspaces.png" alt="Redbox Workspaces Manager" width="180" />
      <br />
      <sub><b>Workspaces Manager</b><br/>Search, filter &amp; jump into any cloud repo workspace</sub>
    </td>
  </tr>
</table>

---

## 🚀 Core Features

Redbox unifies repository browsing, autonomous AI engineering, voice decision handling, cloud shell access, and diff publishing into one seamless mobile workflow:

| Feature | What It Delivers | Technical Backbone |
| :--- | :--- | :--- |
| **Autonomous Coding Agent** | Turns natural-language tasks (`"Add JWT validation"`, `"/pr Add badge"`) into researched, patched, and test-verified code edits | `server/coding.mjs`, `server/mantle.mjs` (Bedrock `20b` → `120b` escalation) |
| **Voice-Interactive Agent Calls** | Rings your phone like a real call when input is needed, reads choices aloud, and resumes from spoken voice or tap answers | `src/components/AgentHub.tsx`, `src/lib/spoken.ts`, Amazon Polly & Expo Speech |
| **Live Fargate Bash Terminal** | Opens an interactive `xterm.js` Linux terminal inside a snapshot of your repository — any file edits sync automatically back to **Review** | `src/components/Shell.tsx`, `server/terminal.html`, `server/fargate.mjs`, `server/sync.mjs` |
| **Automated Fargate Verification** | Runs `npm test`, `tsc --noEmit`, or `pytest` inside isolated containers after `done`, retrying and repairing failures automatically | `server/workspace.mjs`, `server/fargate.mjs` (`CapDrop: ALL`, UID `1000`) |
| **Fast Mobile IDE & Diff Review** | Browse repo files with virtualized search, inspect/edit code directly, and inspect `+`/`-` unified patches or discard per-file changes before shipping | `src/components/Studio.tsx`, Amazon S3 overlays, `diff` |
| **Safe Branch & Draft PR Publishing** | Publishes approved changes strictly to a dedicated `redbox/<id>-<version>` branch & Draft PR (`draft: true`) without touching `main` | `server/workspace.mjs`, GitHub Trees/Commits REST API |
| **Judge Gate & Live Quotas UI** | Protects shared cloud compute with SHA-256 invite checks, IP rate limits, and real-time **Daily Review Quotas** gauges in Profile | `src/components/Invite.tsx`, `src/components/Profile.tsx`, `server/judge.mjs` |
| **One-Time Onboarding & Demo Mode** | Shows animated Preloader + 3 intro slides once on install (`SecureStore`), plus a local Demo Workspace mode to inspect the UI even before sign-in | `src/components/App.tsx`, `src/components/Preloader.tsx`, `src/lib/demo.ts` |

---

## 🧱 HLD 1 — Complete System Architecture

Redbox separates **fast mobile presentation** from **stateful cloud orchestration** and **ephemeral container isolation**, so phones stay responsive while heavy inference, Git trees, and shell processes execute securely on AWS.

<div align="center">
  <a href="docs/Redbox-Final-Architecture.pdf">
    <img src="docs/Redbox-Final-Architecture.png" alt="Redbox End-to-End AWS Architecture Blueprint" width="840" />
  </a>
  <br />
  <sub><b>Redbox System Blueprint:</b> Mobile client, GitHub Device Flow, API Gateway, ECS Fargate, SQS, DynamoDB, S3, Bedrock &amp; Polly (<a href="docs/Redbox-Final-Architecture.pdf">Open PDF</a>).</sub>
</div>

<br />

```mermaid
flowchart TB
    Dev(["Developer / Judge"]) --> Client

    subgraph Client["Mobile & Web Client (Expo 58 · React Native 0.88)"]
        AuthUI["Preloader + Invite + GitHub Device Flow\nPreloader.tsx · Invite.tsx · Connect.tsx"]
        HomeUI["Home, Workspaces & Daily Quotas\nHome.tsx · Workspaces.tsx · Profile.tsx"]
        StudioUI["Workspace IDE & xterm.js Terminal\nStudio.tsx · Shell.tsx"]
        CallUI["Agent Call Screen & Speech\nAgentHub.tsx (expo-speech + Mic)"]
    end

    Client -->|"HTTPS + Origin + X-Redbox: 1"| APIGW["Amazon API Gateway v2\nyvph9glr56 · 25 RPS / 50 Burst"]
    APIGW -->|"Private VPC Link + LinkGroup SG"| CloudMap["AWS Cloud Map\nredbox-review.internal (SRV :8190)"]

    subgraph VPC["Amazon VPC (vpc-0f1efff3f777fa0f9 · us-east-2)"]
        CloudMap -->|"HostGroup SG (TCP 8190 from LinkGroup)"| Server["Amazon ECS + AWS Fargate Service\nredbox-judge-server (512 CPU / 1024 MB)\nExpress 5 + SQS Worker · IAM TaskRole"]
        Server -->|"RunTask / StopTask (ECS API)"| Compute["AWS Fargate Sandboxes\nWorker SG (TCP 443 Egress Only)\nTest Runner (180s) + Bash PTY (1800s)"]
    end

    Server -->|"OAuth · Trees · Tarballs · Draft PRs"| GitHub[("GitHub App & REST API\nRedbox-Nexorax")]
    Server -->|"IAM SigV4 / ConverseCommand"| Bedrock["Amazon Bedrock\ngpt-oss-20b → gpt-oss-120b"]
    Server <-->|"SynthesizeSpeech (action: voice)"| Polly["Amazon Polly\nJoanna MP3 (Cached)"]
    Server -->|"IAM SigV4 POST /jobs"| Dispatch["Amazon API Gateway (4tsawb27og)\nIAM Auth → GatewayRole"]
    Dispatch -->|"AWS_PROXY SQS-SendMessage"| SQS["Amazon SQS (Jobs + DeadLetters)\n120s Visibility · 40s Heartbeat"]
    SQS -->|"Long Poll ReceiveMessage"| Server
    Server <-->|"ConsistentRead + TTL expires"| DDB[("Amazon DynamoDB\nSessions · Jobs · Workspaces")]
    Server <-->|"AES-256 Snapshots, Runtime & Diffs"| S3[("Amazon S3\nWorkspace State & Presigned jobs/")]
    Compute <-->|"Presigned .in / .out / .keys"| S3
    Server -->|"Logs + Redbox/Agent Metrics"| CW["Amazon CloudWatch\nLogs · Metrics · FailedJobs Alarm"]

    Budget["AWS Budgets (RedboxJudges100)\n$100/mo Threshold (us-east-1)"] -->|"ACTUAL > 100%"| SNS["Amazon SNS\nredbox-judge-budget-shutdown"]
    SNS -->|"Invoke"| Lambda["AWS Lambda (ShutdownRole IAM)\nRedboxJudgeBudgetShutdown"]
    Lambda -.->|"Throttle Stage = 0 RPS"| APIGW
    Lambda -.->|"DesiredCount = 0 & StopTask"| Server
```

---

## 🔥 HLD 2 — AWS Cloud Infrastructure & Routing

This infrastructure spans **5 AWS CloudFormation stacks** (`infra/cloud.yaml`, `services.yaml`, `judge-api.yaml`, `judge-runtime.yaml`, `judge-shutdown.yaml`) isolating public API ingress, IAM-signed async dispatch, encrypted state, locked-down VPC Security Groups, Fargate containers, and cross-region cost governance (`us-east-2` runtime + `us-east-1` billing guardrails):

> 📄 **Visual Architecture PDF & Ops Guide:** Inspect [`docs/Redbox-Final-Architecture.pdf`](docs/Redbox-Final-Architecture.pdf) or [`docs/AWS-SERVICES.md`](docs/AWS-SERVICES.md) for deployment commands and probe instructions.

```mermaid
flowchart TB
    Phone["Redbox APK / Web\napp.redbox.mobile"] -->|"1. HTTPS REST"| APIGW["Amazon API Gateway v2\nRedboxReview (yvph9glr56)\n25 RPS / 50 Burst · x-redbox-source"]
    APIGW -->|"2. Private VPC Link (RedboxReview)"| LinkSG["Security Group: LinkGroup\nVPC Link ENIs"]
    LinkSG -->|"3. Service Discovery"| CloudMap["AWS Cloud Map\nPrivateDnsNamespace: redbox-review.internal\napi SRV :8190 · TTL 15s · MULTIVALUE"]

    subgraph VPC["Amazon VPC (vpc-0f1efff3f777fa0f9 · us-east-2)"]
        subgraph ECS["Amazon ECS Cluster (redbox-judge-api-Cluster-piOGCu0bPx0O)"]
            CloudMap -->|"TCP 8190 Ingress Only from LinkGroup"| HostSG["Security Group: HostGroup (sg-00ec1e21ed20621a8)"]
            HostSG --> Server["ECS Service: redbox-judge-server (AWS Fargate)\n512 CPU · 1024 MB · node:22-bookworm-slim\nIAM ExecutionRole + TaskRole (RedboxJudgeRuntime)\nBootstraps _runtime/judge-server.tar.gz from S3"]

            subgraph WorkerSG["Security Group: Network (sg-0fb1d3fbfa3783ef0 · Outbound TCP 443 Only)"]
                WorkerTask["Fargate Test Worker\nredbox-workspaces-Worker-lV1KrGO6op2p:1\n256 CPU · 512 MB · UID 1000 · CapDrop ALL · 180s"]
                TermTask["Fargate Bash Terminal\nredbox-interactive:1\n256 CPU · 512 MB · script PTY · 1800s / 300s idle"]
            end
        end
    end

    Server -->|"IAM SigV4 POST /jobs"| DispatchGW["Amazon API Gateway (4tsawb27og)\nAWS_IAM Auth · 5 RPS / 10 Burst\nIAM GatewayRole (sqs:SendMessage only)"]
    DispatchGW -->|"AWS_PROXY SQS-SendMessage"| SQS["Amazon SQS: Jobs Queue\nSSE Enabled · 120s Visibility · MaxReceiveCount 3"]
    SQS -->|"After 3 Failed Deliveries"| DLQ["Amazon SQS: DeadLetters DLQ\nSSE Enabled · 24h Retention"]
    DLQ -->|"Visible >= 1"| Alarm["Amazon CloudWatch Alarm\nFailedJobs (AWS/SQS)"]
    SQS -->|"15s Long Poll + 40s Visibility Heartbeat"| Server

    Server <-->|"ConsistentRead + TTL expires"| DDB[("Amazon DynamoDB: State\nPAY_PER_REQUEST · pk HASH\nsession#hash · job#uuid · workspace#key")]
    Server <-->|"AES-256 JSON & Runtime Bundle"| S3[("Amazon S3 (Public Access Blocked)\nWorkspace Overlays · _runtime/ · jobs/ (1d) · 35d Purge")]
    Server -->|"ecs:RunTask / StopTask"| WorkerTask
    Server -->|"ecs:RunTask / StopTask"| TermTask
    WorkerTask <-->|"Presigned .in / .out"| S3
    TermTask <-->|"Presigned .in / .out / .keys"| S3

    Server -->|"IAM SigV4 (bedrock) + ConverseCommand"| Bedrock["Amazon Bedrock (us-east-2)\nbedrock-mantle.us-east-2.api.aws\nopenai.gpt-oss-20b → openai.gpt-oss-120b"]
    Server <-->|"SynthesizeSpeechCommand (Joanna MP3)"| Polly["Amazon Polly (us-east-2)\naction: voice + In-Memory Cache"]
    Server -->|"awslogs + PutMetricData"| CW["Amazon CloudWatch\n/ecs/redbox-judge-server (7d)\nNamespace: Redbox/Agent"]

    subgraph CostGuard["Cross-Region Cost Governance (us-east-1)"]
        Budget["AWS Budgets: RedboxJudges100\n$100/mo COST (Excluding Credits)"] -->|"Threshold Trigger"| SNS["Amazon SNS\nredbox-judge-budget-shutdown"]
        SNS -->|"Invoke Lambda"| Lambda["AWS Lambda: RedboxJudgeBudgetShutdown\nNode 22 · IAM ShutdownRole"]
    end

    Lambda -.->|"UpdateStage Throttle = 0"| APIGW
    Lambda -.->|"UpdateService DesiredCount = 0 & StopTask"| Server
```

---

## 🤖 HLD 3 — Autonomous Coding Agent Architecture

Inside [`server/coding.mjs`](server/coding.mjs), [`server/decisions.mjs`](server/decisions.mjs), [`server/mantle.mjs`](server/mantle.mjs), [`server/services.mjs`](server/services.mjs), and [`server/workspace.mjs`](server/workspace.mjs), prompts flow through a deterministic, safety-bounded planning and repair loop:

```mermaid
flowchart TB
    Prompt["Developer Prompt\nchat · /pr · /push · /test"] --> Intent["intent() Parser\nClassify mode: edit | push | pr | test"]
    Intent --> Rebase["continueFromPush()\nAdvance base SHA if previous branch was pushed"]
    Rebase --> Decide{"decisionFor()\nAmbiguous Auth or Payment?"}

    Decide -->|"Yes (Choice Needed)"| Suspend["Save Decision to Amazon S3 & DynamoDB\nTrigger AgentHub CallScreen (expo-speech / Mic)"]
    Suspend -->|"POST action: answer"| AnswerSave["Append Choice & Clear Decision in S3\nIncrement version++"]
    AnswerSave --> Enqueue["API Gateway (4tsawb27og) → SQS Jobs\nBackground Worker continue Loop"]

    Decide -->|"No (Clear Goal)"| Enqueue
    Enqueue --> Preload["rank(paths, goal)\nFilter protected paths (.env, .git, keys, workflows)\nAuto-load manifest <= 8 KB / single source <= 12 KB"]
    Preload --> Route["routeModels()\nSimple ─▶ openai.gpt-oss-20b\nComplex / Retry / Failure ─▶ openai.gpt-oss-120b"]

    Route --> Infer["infer() + extractStep()\nAmazon Bedrock Mantle (IAM SigV4)\n429 / Quota Cooldown Failover (60s / 300s)"]
    Infer --> Step{"Step Action\n(max 28 steps)"}

    Step -->|"search"| Search["Ranked Path Lookup\nTop 80 Safe Candidates"]
    Step -->|"grep"| Grep["Parallel Content Search\n15-File Concurrent Batches (max 40 hits)"]
    Step -->|"read"| Read["Parallel File Reader\nUp to 4 Files × 24K Chars/Chunk"]
    Step -->|"edit"| Edit["applyUniqueEdit() (1-10 edits)\nExact ─▶ LF ─▶ Line-Trimmed Patch\nSave Overlay to Amazon S3"]
    Step -->|"done"| Gate{"Tests Needed?"}

    Search --> LoopCheck{"Stalled / JSON Error?"}
    Grep --> LoopCheck
    Read --> LoopCheck
    Edit -->|"Single tiny non-Node edit"| Complete["Mark Done & Save S3 Summary"]
    Edit -->|"Normal edit"| LoopCheck

    LoopCheck -->|"recoveries < 2"| Route
    LoopCheck -->|"Max Retries Hit"| Pause["Save Partial Edits in Review\nReport Exact Blocker"]

    Gate -->|"Non-Node docs only"| Complete
    Gate -->|"Code / Tests Present (runs < 3)"| FargateTest["Execute Test Command in AWS Fargate\nS3 Presigned .in/.out · CapDrop ALL"]
    FargateTest -->|"Exit != 0"| Route
    FargateTest -->|"Exit == 0"| PublishCheck{"Mode == push or pr?"}
    Complete --> PublishCheck

    PublishCheck -->|"edit / test"| ReviewReady["Edits Ready in Review Tab"]
    PublishCheck -->|"push / pr"| GitPub["GitHub Trees, Commits & Pulls API\nNew Branch redbox/id-version + Draft PR"]
```

- **Optimistic Version Locking:** Every mutation enforces `req.body.version === w.version` (`409 Conflict` on stale writes) backed by an in-memory per-workspace mutex (`locks`).
- **Line-Ending & Stall Safety:** `applyUniqueEdit()` tries exact matching, normalized LF matching, and trimmed line-block matching while preserving original CRLF/LF formatting; repeated identical outputs trigger guided recovery (up to `2` recoveries).
- **Clean Branch Continuity:** Publishing creates `redbox/<id>-<version>` and a Draft PR (`draft: true`), then rebases `w.base` / `w.tree` onto the pushed commit for seamless follow-up edits.

---

## 🔄 UML Sequence Diagram — Agent Call & Execution Flow

This sequence diagram traces the complete developer-in-the-loop workflow across the mobile client, API Gateway, ECS Express backend, Amazon S3, Amazon DynamoDB, Amazon SQS, Amazon Polly, Amazon Bedrock, AWS Fargate, Amazon CloudWatch, and GitHub:

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant App as Mobile App (Expo)
    participant API as API GW + ECS Express
    participant S3 as Amazon S3
    participant DDB as DynamoDB + CloudWatch
    participant SQS as API GW IAM + SQS
    participant AI as Bedrock + Polly
    participant Fargate as Fargate Sandbox
    participant GH as GitHub REST API

    Dev->>App: Send prompt ("Implement authentication")
    App->>API: POST /auth/workspace (action: chat, version)
    API->>API: decisionFor() detects unspecified auth provider
    API->>S3: Save pending job + decision choices (AES-256)
    API->>DDB: Put workspace#key (status: decision)
    API-->>App: 200 OK (decision.question, choices)

    alt App in Background / Minimized
        App->>App: Schedule local alert (redcall.wav)
    end
    Dev->>App: Tap Answer / Open CallScreen
    App->>App: Speak choices aloud (expo-speech)
    Note over App,AI: Server also exposes cached Amazon Polly (Joanna MP3) via action: voice

    alt Hands-Free Voice Reply
        Dev-->>App: Speak "Google OAuth"
        App->>App: expo-speech-recognition + spokenChoice()
    else Touch Reply
        Dev->>App: Tap "Google OAuth"
    end

    App->>API: POST /auth/workspace (action: answer, choice, decisionId)
    API->>S3: Append choice, clear decision (version++)
    API->>DDB: Put job#id (queued) + workspace#key (jobId)
    API->>SQS: IAM SigV4 POST /jobs (API GW 4tsawb27og → SQS Jobs)
    API-->>App: 200 OK (pending: true)

    loop SQS Background Worker + Client Polling
        SQS->>API: Deliver jobId (40s ChangeMessageVisibility heartbeat)
        API->>DDB: Update job#id (running)
        API->>AI: IAM SigV4 Bedrock Mantle (gpt-oss-20b → 120b)
        AI-->>API: Return search / grep / read / edit JSON action
        API->>GH: Fetch missing source blobs (SHA-cached)
        API->>S3: Save updated diff overlay (AES-256)
        App->>API: Poll continue / activity phase
        API-->>App: Live progress snapshot
    end

    API->>AI: Bedrock returns {"action": "done", ...}
    API->>S3: Upload presigned jobs/uuid.in (archive + overlay)
    API->>Fargate: ECS RunTask (Worker, CapDrop ALL, UID 1000)
    Fargate->>S3: Download .in & upload .out (exit code + logs)
    Fargate-->>API: Task STOPPED (exitCode: 0)
    API->>S3: Read .out + persist completion history
    API->>DDB: Put job#id (complete) & PutMetricData (Redbox/Agent)
    App-->>Dev: Render diff patches in Review (ready for Draft PR)
```

---

## ⚡ AWS Services Deep Dive

All **16 AWS services** (covering every service in the **AWS Tech Stack** plus Cloud Map, Budgets, SNS, and Lambda — provisioned declaratively across **5 AWS CloudFormation stacks**: [`cloud.yaml`](infra/cloud.yaml), [`services.yaml`](infra/services.yaml), [`judge-api.yaml`](infra/judge-api.yaml), [`judge-runtime.yaml`](infra/judge-runtime.yaml), and [`judge-shutdown.yaml`](infra/judge-shutdown.yaml)) map directly to modules in [`server/`](server):

| AWS Service | Stack / Code Reference | Configuration & Engineering Rationale |
| :--- | :--- | :--- |
| **Amazon Bedrock** | [`server/mantle.mjs`](server/mantle.mjs), [`server/coding.mjs`](server/coding.mjs), [`server/workspace.mjs`](server/workspace.mjs), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml) | Signs HTTPS requests with IAM `@smithy/signature-v4` (`service: 'bedrock'`) to `bedrock-mantle.us-east-2.api.aws` (plus `ConverseCommand` fallback via `BedrockRuntimeClient`); dynamically escalates complex prompts, retries, and test failures from `openai.gpt-oss-20b` to `openai.gpt-oss-120b`. |
| **Amazon S3** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml), [`server/workspace.mjs`](server/workspace.mjs), [`server/fargate.mjs`](server/fargate.mjs) | Private encrypted buckets (`AES256`, public access blocked) storing workspace snapshots/overlays (`owner-id.json`), the `_runtime/judge-server.tar.gz` bootstrap bundle, and presigned Fargate I/O (`jobs/*.in`, `.out`, `.keys` with `1d` expiry and `35d` bucket purge). |
| **Amazon ECS** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`server/fargate.mjs`](server/fargate.mjs) | Orchestrates cluster `redbox-judge-api-Cluster-piOGCu0bPx0O`, the long-running `redbox-judge-server` service with Cloud Map registration & HTTP health checks, and on-demand `RunTask`/`DescribeTasks`/`StopTask` lifecycle calls. |
| **AWS Fargate** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`server/fargate.mjs`](server/fargate.mjs) | Serverless container compute running the Express API (`512 CPU / 1024 MB`), sandbox test worker (`redbox-workspaces-Worker-lV1KrGO6op2p:1`, `256 CPU / 512 MB`, `UID 1000`, `CapDrop: ALL`, `180s` wrapper), and interactive `xterm.js` Bash shell (`redbox-interactive:1`, `1800s` wrapper). |
| **Amazon VPC** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`server/fargate.mjs`](server/fargate.mjs) | Isolated `vpc-0f1efff3f777fa0f9` (`us-east-2`) hosting private API Gateway VPC Link ENIs, ECS server subnets (`subnet-00d20eec076458af0`, `subnet-0c9d729f55cff4c72`), and sandbox subnets. |
| **VPC Security Groups** | [`infra/cloud.yaml`](infra/cloud.yaml), [`infra/judge-api.yaml`](infra/judge-api.yaml) | Three-tier network isolation: `LinkGroup` (VPC Link) → `HostGroup` (`sg-00ec1e21ed20621a8`, allows inbound TCP `8190` strictly from `LinkGroup`) and `Network` (`sg-0fb1d3fbfa3783ef0`, sandbox egress restricted to TCP `443` only). |
| **AWS IAM** | [`infra/services.yaml`](infra/services.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`infra/judge-shutdown.yaml`](infra/judge-shutdown.yaml), [`server/mantle.mjs`](server/mantle.mjs), [`server/services.mjs`](server/services.mjs) | Least-privilege roles (`ExecutionRole`, `TaskRole: RedboxJudgeRuntime`, `GatewayRole` restricted to `sqs:SendMessage`, `ShutdownRole`) plus runtime IAM SigV4 request signing (`bedrock`, `execute-api`, `s3`). |
| **Amazon Polly** | [`server/workspace.mjs`](server/workspace.mjs), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml) | Exposes `SynthesizeSpeechCommand` (`VoiceId: 'Joanna'`, `OutputFormat: 'mp3'`) with in-memory `clips` caching and per-account daily voice quotas (`10/24h`) via `POST /auth/workspace` (`action: 'voice'`). |
| **Amazon API Gateway (v2)** | [`infra/judge-api.yaml`](infra/judge-api.yaml), [`infra/services.yaml`](infra/services.yaml) | Public judge HTTP API (`yvph9glr56`, `25 RPS / 50 burst`) forwarding client IP via `x-redbox-source` over a Private VPC Link; plus internal IAM-authorized `4tsawb27og` (`POST /jobs`, `5 RPS / 10 burst`) invoking SQS directly with zero compute. |
| **AWS Cloud Map** | [`infra/judge-api.yaml`](infra/judge-api.yaml) | `PrivateDnsNamespace` (`redbox-review.internal`) and `ServiceDiscovery::Service` (`api`, `SRV` record, `TTL: 15s`, `MULTIVALUE`) dynamically mapping healthy `redbox-judge-server` Fargate tasks on port `8190`. |
| **Amazon SQS (+ DLQ)** | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) | SSE-encrypted `Jobs` queue (`120s` visibility, `15s` long poll, `40s` `ChangeMessageVisibilityCommand` heartbeat, `maxReceiveCount: 3`) paired with `DeadLetters` (`24h` retention) for durable async coding execution. |
| **Amazon DynamoDB** | [`infra/services.yaml`](infra/services.yaml), [`server/services.mjs`](server/services.mjs) | `PAY_PER_REQUEST` `State` table (`pk` hash key, `ConsistentRead: true`, TTL `expires`) storing SHA-256 session keys (`session#<hash>`), job lifecycles (`job#<uuid>`), and workspace lease pointers (`workspace#<owner>/<id>`). |
| **Amazon CloudWatch** | [`infra/services.yaml`](infra/services.yaml), [`infra/judge-runtime.yaml`](infra/judge-runtime.yaml), [`server/services.mjs`](server/services.mjs) | Streams container logs to `/ecs/redbox-judge-server` (`7d` retention), records `Redbox/Agent` custom metrics (`JobsCompleted`, `JobsFailed`, `JobsStopped`, `JobDuration`, `WorkerHealthCheck`), and triggers `FailedJobs` alarm on DLQ messages `>= 1`. |
| **AWS Budgets** | [`infra/judge-budget.json`](infra/judge-budget.json) | `RedboxJudges100` monitors `$100/month` `COST` spend (`IncludeCredit: false`) across the evaluation account before credits. |
| **Amazon SNS** | [`infra/judge-shutdown.yaml`](infra/judge-shutdown.yaml) | `redbox-judge-budget-shutdown` topic in `us-east-1` with a scoped topic policy allowing only `budgets.amazonaws.com` to publish threshold alerts. |
| **AWS Lambda** | [`infra/judge-shutdown.yaml`](infra/judge-shutdown.yaml) | `RedboxJudgeBudgetShutdown` (Node `22.x`) invoked by SNS to throttle API Gateway `yvph9glr56` to `0 RPS`, set `redbox-judge-server` `DesiredCount: 0`, and stop active tasks cleanly. |

### Live AWS Console Verification (Active Services)

> **For Judges:** The screenshot below is taken directly from the live AWS Billing Console (**Charges by service**) for the deployed Redbox environment, showing **20 total active AWS services** including **Elastic Container Service**, **Bedrock**, **API Gateway**, **AWS Cloud Map**, **CloudFormation**, **CloudShell**, **CloudWatch**, **Data Transfer**, and **DynamoDB** alongside active free-tier/credit coverage (`USD 0.00` pre-tax charges).

<div align="center">
  <img src="docs/aws-active-services.png" alt="AWS Billing Console showing 20 active services including Elastic Container Service, Bedrock, API Gateway, Cloud Map, CloudFormation, CloudWatch, and DynamoDB" width="900" />
  <br />
  <sub><b>Live AWS Console — Charges by Service:</b> 20 active AWS services provisioned for the Redbox backend &amp; judge evaluation environment.</sub>
</div>

---

## 📊 Traditional Mobile Coding vs. Redbox Cloud Agent

| Experience Dimension | Generic Chat / Mobile Code Editors | Redbox (AWS Cloud Agent + Mobile IDE) |
| :--- | :--- | :--- |
| **Repository Access** | Manual file copy-pasting or fragile local cloning on the phone | Instant GitHub App tree import cached as lightweight S3 overlays |
| **Code Editing Accuracy** | Hallucinates line numbers or corrupts spacing & line endings | Ranked path lookup, parallel `grep`, chunked `read`, and CRLF-safe unique patching |
| **Handling Ambiguity** | Guesses architectural choices blindly or stalls silently | Proactive decision detector triggers an **incoming Agent Call** with voice & tap replies |
| **Testing & Terminal** | No real shell, runtime, or isolated test execution | Ephemeral non-root **AWS Fargate** test runner & live `xterm.js` Bash shell synced to Review |
| **Safety & Publishing** | Risks secret leaks or unreviewed pushes straight to `main` | Zero secrets on device, `CapDrop: ALL` sandboxes, visual diffs, and isolated **Draft PRs** |

---

## 🔒 Security, Isolation & Cost Governance

| Layer | Implemented Guardrails |
| :--- | :--- |
| **Client Binary** | `.easignore` excludes `.env*`, `.redbox/`, keystores, logs, and backend files; non-web judge builds enforce `https://` API URL validation (`src/lib/github.ts`). |
| **Authentication & Sessions** | `X-Redbox: 1` header check + strict Origin check (`server/server.mjs`), `1h` in-memory GitHub token expiry, SHA-256 hashed DynamoDB session records (`session#<hash>`), and timing-safe SHA-256 invite checks (`server/judge.mjs`). |
| **Filesystem & Repository Safety** | Rejects `..`, null bytes, `.git`, `.env*`, `.github/workflows/*`, private keys, binaries, and files `> 200 KB`; Fargate staging walks every path component and blocks symlinks (`Symlink blocked`). |
| **Container Sandboxing** | Worker and interactive Fargate tasks drop all Linux capabilities (`CapDrop: ALL`), execute as non-root `1000:1000`, enforce `timeout 180`/`1800`, and restrict egress via `sg-0fb1d3fbfa3783ef0` to outbound TCP `443` only. |
| **Abuse & Cost Limits** | Invite brute-force throttling (`25` tries / 10 min / IP), 30-day review window expiry (`410`), per-GitHub-account 24h quotas (`20` agent / `4` compute / `10` voice + `8x` global caps), API Gateway rate limiting (`25 RPS`), and automated `$100` monthly budget shutdown (`infra/judge-shutdown.yaml`). |

---

## 📈 Verified Engineering Metrics

| Metric / Capability | Measured Codebase Value | Source Reference |
| :--- | :--- | :--- |
| **Automated Unit Test Suite** | **16 test cases across 6 suites** (`coding`, `judge`, `server`, `services`, `sync`, `workspace`) + 2 live AWS probes | [`tests/`](tests) (`npm test`) |
| **Coding Agent Bounds** | Max **28 steps/task**, **4** parallel file reads (`24K` chars/chunk), **15-file** concurrent `grep`, **3** Fargate test runs, **2** recovery retries | [`server/coding.mjs`](server/coding.mjs), [`server/workspace.mjs`](server/workspace.mjs) |
| **Bedrock Model Escalation** | Routes fast tasks to `openai.gpt-oss-20b`; escalates complex prompts/retries/test failures to `openai.gpt-oss-120b` with quota cooldown failover | [`server/coding.mjs`](server/coding.mjs), [`server/mantle.mjs`](server/mantle.mjs) |
| **Fargate Sandbox Isolation** | Non-root `1000:1000`, `CapDrop: ALL`, `180s` test timeout, `1800s` (30 min, 5 min idle) Bash PTY with bidirectional S3 delta sync | [`server/fargate.mjs`](server/fargate.mjs), [`server/sync.mjs`](server/sync.mjs) |
| **SQS + DynamoDB Resilience** | `120s` queue visibility, `40s` lease heartbeat, `3` max deliveries → `24h` DLQ + `ConsistentRead: true` state records | [`server/services.mjs`](server/services.mjs), [`infra/services.yaml`](infra/services.yaml) |
| **Per-Judge Quota Guardrails** | `20` agent actions, `4` compute sessions, `10` voice syntheses per 24h per GitHub account (visible live in **Profile → Daily Review Quotas**) | [`server/judge.mjs`](server/judge.mjs), [`src/components/Profile.tsx`](src/components/Profile.tsx) |

---

## 🧪 Judge Testing Walkthrough

Follow these **4 quick phases in order** to evaluate Redbox end-to-end on your Android phone (Android 8.0+):

> **Private Judge Access Code:** Provided inside the hackathon submission notes (kept out of this public repo via SHA-256 verification).

### Phase 1 — Install & Connect GitHub *(2 Minutes)*
1. Download **`Redbox-v1.0.0.apk`** from [**Google Drive**](https://drive.google.com/file/d/18buQsaex4d5HA6CQKmc8KCK0XE7bYBds/view?usp=sharing) *(or the [EAS Mirror](https://expo.dev/artifacts/eas/hr52egctcefNdzL6-5xVzhhIskckgqc-EnXgk2C0seQ.apk); uninstall any older debug build first)*.
2. Open **Redbox**, swipe or skip through the one-time intro slides, tap **Continue with GitHub**, and enter your **private 16-character invite code**.
3. Copy the GitHub Device Flow code shown on screen, tap **Open GitHub** to authorize, and return to Redbox.
4. In **New Workspace**, tap **Manage GitHub repository access**, install **Redbox-Nexorax** on a **disposable repository with at least one commit**, tap **Refresh**, and select **Create Workspace**.

### Phase 2 — Trigger an Autonomous Coding Task & "Agent Call"
1. Inside the workspace **Agent** tab, send an intentionally open-ended prompt such as:
   > `"Implement authentication"`
2. Redbox detects the missing architectural decision and opens the decision flow (or triggers a high-priority incoming call alert when minimized).
3. Tap **Answer** to hear the spoken choices, then speak *"Google OAuth"* (or tap your preferred option) to watch Redbox resume via **SQS → Bedrock** automatically.

### Phase 3 — Live Cloud Bash Terminal (`AWS Fargate`)
1. Switch to the **Terminal** tab inside your workspace and tap **Connect** to spin up a real `xterm.js` Bash session running on **AWS Fargate**.
2. Inspect files, run commands, or modify a text file in Bash — any modified files within `200 KB` automatically sync back into the **Review** tab when synced or disconnected.

### Phase 4 — Inspect Diffs, Open a Draft PR & Check Quotas
1. Tap **Review** to inspect unified `+`/`-` patches per file and run automated verification, or discard individual edits.
2. Send `/pr Add verification badge` or tap publish to create a dedicated `redbox/<id>-<version>` branch & Draft PR on GitHub without mutating `main`.
3. Open **Profile** to view your live **Daily Review Quotas** across **AI Agent Runs**, **Compute & Bash**, and **Voice Prompts**.

---

## 🎬 Demo Video

Watch the end-to-end walkthrough of **Redbox** in action — connecting GitHub from mobile, triggering an autonomous coding task, answering a real-time **Agent Call**, running commands in the live **AWS Fargate** terminal, and shipping a reviewed **Draft PR**:

<div align="center">
  <a href="https://youtu.be/GiBa6LxrmA4">
    <img src="https://img.youtube.com/vi/GiBa6LxrmA4/hqdefault.jpg" alt="Redbox End-to-End Walkthrough on YouTube" width="680" />
  </a>
  <br />
  <sub><b><a href="https://youtu.be/GiBa6LxrmA4">▶ Watch Redbox Walkthrough on YouTube (<code>youtu.be/GiBa6LxrmA4</code>)</a></b></sub>
</div>

---

## 📄 Open Source License

Redbox is licensed under the permissive **[MIT License](LICENSE)** — open source and free to inspect, fork, and deploy.

---

## 📂 Project Structure

Redbox is organized cleanly into five focused layers — **Mobile Client (`src/`)**, **Cloud Orchestrator (`server/`)**, **AWS Infrastructure (`infra/`)**, **Automated Tests (`tests/`)**, and **Docs & Assets (`docs/`, `assets/`, `scripts/`)**:

```text
RED_BOX/
├── src/                               # Mobile & Web App (Expo 58 · React Native 0.88 · TypeScript)
│   ├── app/                           # Expo Router file-based navigation routes
│   │   ├── _layout.tsx                # Root Stack navigator & global providers
│   │   ├── index.tsx                  # Entry route (Onboarding / Home)
│   │   ├── new-workspace.tsx          # GitHub repository picker & workspace creation route
│   │   └── workspace.tsx              # Active workspace IDE route
│   ├── components/                    # Modular screens & IDE UI modules
│   │   ├── App.tsx                    # App shell, SecureStore onboarding flow & navigation state
│   │   ├── Preloader.tsx              # Branded launch preloader screen
│   │   ├── Invite.tsx                 # Private judge invite verification screen
│   │   ├── Connect.tsx                # GitHub App Device Flow sign-in & Demo Workspace launcher
│   │   ├── Home.tsx                   # Main dashboard & quick action shortcuts
│   │   ├── Workspaces.tsx             # Searchable workspace manager & branch status cards
│   │   ├── GithubFiles.tsx            # GitHub repository & branch selector
│   │   ├── Studio.tsx                 # Core Workspace IDE (Agent chat, File Explorer, Editor, Diff Review)
│   │   ├── Shell.tsx                  # Embedded xterm.js live Bash terminal WebView
│   │   ├── AgentHub.tsx               # Incoming CallScreen, notifications & voice reply UI
│   │   ├── Agents.tsx                 # Agent activity & orchestration controls
│   │   ├── Profile.tsx                # Account settings & live Daily Review Quotas display
│   │   ├── Surface.tsx                # Shared dark surface & layout primitives
│   │   └── ChatArt.tsx                # Chat & assistant visual artwork components
│   ├── lib/                           # Client utilities & state management
│   │   ├── github.ts                  # Typed HTTPS API client, timeout & URL guards
│   │   ├── demo.ts                    # Zustand store for offline Demo Workspace exploration
│   │   └── spoken.ts                  # Natural-language voice choice matcher
│   └── styles/                        # Web-specific styling helpers
│       ├── fields.css                 # Custom input focus & scrollbar styling
│       └── css.d.ts                   # TypeScript CSS module declarations
│
├── server/                            # Express 5 Backend, Agent Engine & AWS Worker
│   ├── preview.mjs                    # Server entrypoint (`:8190`) + SQS worker bootstrap
│   ├── server.mjs                     # Auth routes, Origin/X-Redbox security & GitHub Device Flow
│   ├── workspace.mjs                  # Workspace lifecycle, S3 snapshots, Diff/PR publishing & Polly TTS
│   ├── coding.mjs                     # Autonomous coding loop (search, grep, read, CRLF-safe edit, verify)
│   ├── decisions.mjs                  # Pre-execution ambiguity detector (auth/payment choices)
│   ├── mantle.mjs                     # IAM SigV4 client for Amazon Bedrock (`gpt-oss-20b` → `120b`)
│   ├── fargate.mjs                    # AWS Fargate task runner for test execution & Bash PTY shells
│   ├── sync.mjs                       # Bidirectional file delta sync between Fargate terminal & S3
│   ├── services.mjs                   # DynamoDB TTL state, SQS consumer, lease heartbeat & CloudWatch metrics
│   ├── judge.mjs                      # SHA-256 invite gate, IP throttling, 30-day expiry & 24h quotas
│   └── terminal.html                  # xterm.js browser/WebView terminal bridge served at `/terminal.html`
│
├── infra/                             # AWS CloudFormation IaC & Cost Governance
│   ├── cloud.yaml                     # Base S3 workspace bucket & core cloud resources
│   ├── services.yaml                  # DynamoDB table, SQS + DLQ, IAM API Gateway `/jobs` & CloudWatch alarm
│   ├── judge-api.yaml                 # Public API Gateway v2 (`25 RPS`), VPC Link & Cloud Map SRV
│   ├── judge-runtime.yaml             # ECS Fargate API service, test worker & interactive Bash task defs
│   ├── judge-shutdown.yaml            # Cross-region SNS + Lambda automated budget circuit breaker
│   ├── judge-budget.json              # $100/month AWS Budgets threshold definition
│   └── services.ps1                   # PowerShell deployment & lifecycle helper for SQS/DDB stack
│
├── tests/                             # Node Built-In Test Suites & Live AWS Verification Probes
│   ├── coding.test.mjs                # Agent model escalation, throttling failover, decision & CRLF edit tests
│   ├── judge.test.mjs                 # Invite hash verification, expiry & quota enforcement tests
│   ├── server.test.mjs                # GitHub device flow, pagination, file access & logout tests
│   ├── services.test.mjs              # SQS/DynamoDB opt-in config, delivery & lease recovery tests
│   ├── sync.test.mjs                  # Fargate shell delta merge & reversion tests
│   ├── workspace.test.mjs             # Snapshot isolation & Draft PR branch publishing tests
│   ├── services-check.mjs             # Live AWS SQS + DynamoDB integration verification script
│   └── worker-health.mjs              # Live worker heartbeat & CloudWatch metric probe
│
├── docs/                              # Architecture Blueprints & Operations Docs
│   ├── AWS-SERVICES.md                # Step-by-step AWS stack deployment & probe guide
│   ├── Redbox-Final-Architecture.png  # High-resolution system architecture image
│   ├── Redbox-Final-Architecture.pdf  # Printable vector architecture blueprint
│   ├── Redbox-Final-Architecture.svg  # Scalable SVG diagram source
│   ├── Redbox-Final-Architecture.html # Interactive HTML architecture viewer
│   └── aws-active-services.png        # Live AWS Billing Console screenshot (20 active services)
│
├── assets/                            # App Artwork, Screenshots & Audio
│   ├── redbox.png                     # Launch screen artwork
│   ├── onboarding.png                 # 3-panel onboarding showcase
│   ├── connect.png                    # GitHub connect & demo workspace screenshot
│   ├── dashboard.png                  # Mobile Home dashboard screenshot
│   ├── workspaces.png                 # Workspaces list screenshot
│   ├── redbox-icon.png                # README & brand logo icon
│   ├── redcall.wav                    # Incoming Agent Call ringtone audio
│   └── icon.png / splash-icon.png / favicon.png / android-icon-*.png
│
├── scripts/                           # Windows Android Build Helpers
│   ├── android-dev.ps1                # USB debugging helper (`adb reverse` for `:8190` & `:8081`)
│   └── short-path.gradle              # Gradle short-path hook avoiding Windows 260-char CMake limits
│
├── public/
│   └── call-worker.js                 # Web service worker for background Agent Call alerts
│
├── releases/                          # Local signed APK output folder (binaries git-ignored)
├── .env.example                       # Environment template for GitHub App & AWS settings
├── .easignore                         # Excludes secrets, logs & server files from mobile APK builds
├── app.json / eas.json                # Expo SDK 58 app manifest & EAS Build release profiles
├── index.ts / package.json            # Entrypoint, npm scripts (`preview`, `test`, `lint`) & dependencies
├── eslint.config.js / tsconfig.json   # Expo ESLint & TypeScript configuration
├── AGENTS.md                          # Expo SDK 58 engineering guidelines
└── LICENSE                            # MIT License
```

---

## 💻 Local Setup & Reproducibility

Follow these steps to run the Express/AWS backend locally alongside the Expo mobile app or deploy the AWS stack from source.

### 1. System Prerequisites

| Requirement | Recommended Version / Configuration |
| :--- | :--- |
| **Node.js & npm** | Node.js `v18+` (Node 22 recommended for server & test runner) |
| **Android Development (Optional for Device Run)** | Android Studio SDK + JDK 17/21 JBR (`$env:JAVA_HOME`) with USB Debugging enabled |
| **GitHub App** | GitHub App with **Device Flow enabled** (`GITHUB_CLIENT_ID`, `GITHUB_APP_SLUG`) |
| **AWS Account (`us-east-2`)** | Access to **Amazon Bedrock**, **S3**, **ECS Fargate**, **Polly**, and optional **SQS / DynamoDB / API Gateway** |

### 2. Clone, Configure & Start Backend
```bash
git clone https://github.com/Nexorax-nk/RED_BOX.git
cd RED_BOX
npm ci
cp .env.example .env.local
# Fill GITHUB_CLIENT_ID, GITHUB_APP_SLUG, REDBOX_BUCKET, REDBOX_MODEL, etc. in .env.local
```

Start the Express API server (plus the AWS SQS worker when `REDBOX_TABLE`, `REDBOX_QUEUE`, and `REDBOX_GATEWAY` are configured in `.env.local`):
```bash
npm run preview
```

### 3. Launch the Mobile Client
- **Expo Metro Server (Web / Dev Client):**
  ```bash
  npx expo start
  ```
- **Connected Android Phone via USB (Windows PowerShell — automatically forwards ports `8190` & `8081`):**
  ```powershell
  ./scripts/android-dev.ps1
  ```

### 4. Automated Checks & AWS Infrastructure Verification
```bash
npx tsc --noEmit        # TypeScript strict check
npx expo lint           # Expo + React Compiler lint rules
npm test                # Run all 16 unit tests across 6 suites
```

For disposable AWS SQS + DynamoDB deployment and live probe verification (`tests/services-check.mjs` and `tests/worker-health.mjs`), see [`docs/AWS-SERVICES.md`](docs/AWS-SERVICES.md) and [`infra/services.ps1`](infra/services.ps1).

### 5. Common Troubleshooting

| Issue | Root Cause | Quick Fix |
| :--- | :--- | :--- |
| **`Could not reach GitHub. Please retry.` on Phone** | Local preview server isn't running or ADB reverse isn't active | Start `npm run preview`, run `adb reverse tcp:8190 tcp:8190`, or use `./scripts/android-dev.ps1`. |
| **CMake / Gradle path-length build error on Windows** | Windows path exceeds 260 characters during native Android builds | Use the included `-I ../scripts/short-path.gradle` hook via `./scripts/android-dev.ps1`. |
| **Sign-in returns `403 Check your private Redbox invite code`** | Judge mode (`REDBOX_JUDGE=1`) requires the private SHA-256 invite | Enter the 16-character invite code on the Unlock screen, or omit `REDBOX_JUDGE` for local open dev. |
| **Fargate test execution reports `No tests discovered`** | Repository lacks a `test` script, test files, or `typecheck` target | Use the live **Terminal** tab or add unit tests (`npm test` / `pytest`) inside the repository. |

---

<div align="center">
  <b>Built with ❤️ by Naveen Kumar.</b><br/>
  <i>Code anywhere. Ship cleanly — your cloud engineering studio in your pocket.</i>
</div>
