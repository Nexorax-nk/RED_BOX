# Redbox

Mobile-first AI coding workspace powered by **Expo / React Native**, **GitHub App Device Flow**, and **AWS** (API Gateway, ECS Fargate, Amazon Bedrock, DynamoDB, SQS, S3, Amazon Polly, Cloud Map, CloudWatch, and AWS Budgets).

---

## Project Structure

```text
.
├── src/
│   ├── app/                  # Expo Router screens (_layout, index, new-workspace, workspace)
│   ├── components/           # Mobile UI screens & feature modules (Studio, Shell, Profile, etc.)
│   ├── lib/                  # API client, Zustand store & speech parser
│   └── styles/               # Web stylesheet and CSS declarations
├── server/                   # Express backend, Bedrock coding agent, Fargate & SQS workers
├── tests/                    # Node unit tests and AWS integration probes
├── infra/                    # AWS CloudFormation stacks, budget config & deploy scripts
├── scripts/                  # Local Android development & build helper scripts
├── docs/                     # AWS architecture diagrams and service documentation
├── assets/                   # Launcher icons, onboarding illustrations & notification audio
├── public/                   # Web push notification service worker
├── app.json                  # Expo app configuration
├── eas.json                  # EAS Build profiles
└── package.json              # Scripts & dependencies
```

---

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Configure environment variables:
   - Copy `.env.example` to `.env.local` and set your GitHub App credentials (`GITHUB_CLIENT_ID`, `GITHUB_APP_SLUG`) and AWS resource variables.
3. Start the backend API server:
   ```bash
   npm run preview
   ```
4. Start the Expo app:
   ```bash
   npx expo start
   ```

---

## Verification

```bash
npx tsc --noEmit        # TypeScript check
npx expo lint           # ESLint / Expo lint
npm test                # Run all backend & agent unit tests
```

---

## AWS Infrastructure (`infra/`)

- `cloud.yaml` — S3 snapshot storage, ECS cluster, Fargate worker task definition & security group
- `services.yaml` — DynamoDB TTL state table, encrypted SQS + DLQ, IAM-protected API Gateway HTTP dispatch, CloudWatch alarm
- `judge-api.yaml` — Public HTTPS API Gateway VPC Link + Cloud Map SRV discovery + S3 lifecycle bucket
- `judge-runtime.yaml` — Hosted ECS Fargate backend server with per-user quotas & review expiry
- `judge-shutdown.yaml` / `judge-budget.json` — Automated SNS + Lambda cutoff triggered by AWS Budgets (`RedboxJudges100`)

See [`docs/AWS-SERVICES.md`](docs/AWS-SERVICES.md) and [`docs/Redbox-Final-Architecture.pdf`](docs/Redbox-Final-Architecture.pdf) for full architecture details.
