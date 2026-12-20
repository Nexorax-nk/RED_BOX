param(
 [ValidateSet('deploy','serve','verify','remove','status')] [string]$Action='status',
 [ValidatePattern('^redbox-svc-[a-zA-Z0-9-]+$')] [string]$Stack='redbox-svc-runtime'
)
$ErrorActionPreference='Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$env:AWS_REGION='us-east-2'
if (!$env:AWS_PROFILE) {$env:AWS_PROFILE='redbox'}
$aws=Join-Path $env:LOCALAPPDATA 'Programs/Amazon/AWSCLIV2/aws.exe'
if (!(Test-Path $aws)) {$aws='aws'}
function Invoke-RedboxAws {
  & $aws @args --no-cli-pager
  if ($LASTEXITCODE) { throw 'AWS command failed' }
}
if ($Action -eq 'deploy') {
 Invoke-RedboxAws cloudformation deploy --stack-name $Stack --template-file (Join-Path $PSScriptRoot 'services.yaml') --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset
 return
}
if ($Action -eq 'remove') {
 Invoke-RedboxAws cloudformation delete-stack --stack-name $Stack
 Invoke-RedboxAws cloudformation wait stack-delete-complete --stack-name $Stack
 return
}
$info=Invoke-RedboxAws cloudformation describe-stacks --stack-name $Stack --output json | ConvertFrom-Json
$deployment=$info.Stacks[0]
if ($Action -eq 'status') { $deployment.StackStatus; return }
if ($deployment.StackStatus -notin 'CREATE_COMPLETE','UPDATE_COMPLETE') {throw 'Stack is not ready'}
foreach ($item in $deployment.Outputs) {
 switch ($item.OutputKey) {
  REDBOXQUEUE {$env:REDBOX_QUEUE=$item.OutputValue}
  REDBOXGATEWAY {$env:REDBOX_GATEWAY=$item.OutputValue}
  REDBOXTABLE {$env:REDBOX_TABLE=$item.OutputValue}
  Alarm {$alarm=$item.OutputValue}
 }
}
if ($Action -eq 'verify') {
 if (!$Stack.StartsWith('redbox-svc-check-')) {throw 'Verification requires an isolated redbox-svc-check- stack'}
 node tests/services-check.mjs
 if ($LASTEXITCODE) {throw 'Integration check failed'}
 Invoke-RedboxAws cloudwatch describe-alarms --alarm-names $alarm --query 'MetricAlarms[].AlarmName'
} else {
 node --env-file-if-exists=.env.local server/preview.mjs
}
