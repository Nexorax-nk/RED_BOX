# Redbox job services

The stack adds an IAM-protected POST /jobs HTTP API, an encrypted SQS queue with a dead-letter queue, a DynamoDB TTL table, and a CloudWatch dead-letter alarm. The Redbox/Agent namespace receives completion, failure, stop and duration metrics. CloudWatch retains historical datapoints after stack deletion.

With REDBOX_TABLE, REDBOX_QUEUE and REDBOX_GATEWAY set in .env.local, npm run preview starts the AWS worker alongside Express. Run only one instance. To verify the running worker without sending code to a model, run `node --env-file=.env.local tests/worker-health.mjs`. It checks unsigned rejection, sends a signed probe through API Gateway and SQS, and waits for the worker to publish a CloudWatch metric and acknowledge through DynamoDB. Remove these three settings before switching back to inline processing.

## Disposable AWS verification

Use PowerShell in the project root after npm ci. Use an authenticated redbox AWS CLI profile or set AWS_PROFILE. Region is us-east-2. Running these commands creates billable resources. Use a unique stack name and never run the verification consumer against a production queue.

~~~powershell
$name = 'redbox-svc-check-' + [guid]::NewGuid().ToString()
try {
  ./infra/services.ps1 deploy $name
  ./infra/services.ps1 verify $name
} finally {
  ./infra/services.ps1 remove $name
}
~~~

Verification submits a synthetic authentication decision through the real workspace handler. GitHub data and inference are fixtures. The test checks unsigned rejection, signed delivery, status tracking, duplicate suppression and CloudWatch writes. It uses no customer repository and publishes nothing.

## Run the application

Keep the existing workspace stack and local .env.local. Stop the standalone preview before starting a second server on port 8190.

~~~powershell
./infra/services.ps1 deploy
./infra/services.ps1 serve
~~~

To retire this stack, stop the server after draining jobs and run ./infra/services.ps1 remove. This deletes the table, queues and alarm. It does not delete the separate workspace stack. Restart npm run preview for the original inline processing mode.

## Operating boundaries

The Expo client retains its Express /auth endpoints. Express signs requests to API Gateway with SigV4. The gateway role can send only to this queue. The backend needs execute-api:Invoke on POST /jobs, SQS receive/delete/change-visibility, DynamoDB get/put/delete and CloudWatch PutMetricData in addition to the existing workspace permissions. Stack provisioning requires CloudFormation and resource creation permissions including IAM role creation.

Run one backend instance per stack. The worker runs in that process and keeps working when the phone disconnects. A live backend and valid GitHub session are required. Session tokens and workspace locks remain in memory. DynamoDB records hashed session IDs, owner, workspace and job state for one hour. S3 remains authoritative for workspace content and pending decisions. Restarting the backend requires signing in again and resuming saved work. Unclaimed messages move to the DLQ after three deliveries. Application failures are recorded for explicit recovery to avoid automatically repeating GitHub writes. Monitor the alarm in CloudWatch. No email subscription is created.
