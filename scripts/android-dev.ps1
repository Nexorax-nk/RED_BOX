$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = Join-Path $env:USERPROFILE 'AppData\Local\Android\Sdk'
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"
Set-Location (Split-Path $PSScriptRoot -Parent)
$serial = adb get-serialno
if ($LASTEXITCODE -ne 0 -or !$serial -or $serial -eq 'unknown') {
  adb devices -l
  throw 'Connect and authorize one Android phone before launching Redbox.'
}
foreach ($port in 8190,8081) {
  adb -s $serial reverse "tcp:$port" "tcp:$port"
  if ($LASTEXITCODE -ne 0) { throw "Cannot forward port $port to Redbox." }
}
$env:EXPO_PUBLIC_API_URL = 'http://127.0.0.1:8190'
if (!(Test-Path android/gradlew.bat)) {
  npx.cmd expo prebuild --platform android
  if ($LASTEXITCODE) { throw 'Android prebuild failed.' }
}
$abi = (adb -s $serial shell getprop ro.product.cpu.abi).Trim()
if ($abi -notin 'arm64-v8a','armeabi-v7a','x86','x86_64') { throw 'Unknown Android architecture.' }
$env:NODE_ENV = 'development'
Push-Location android
try {
  ./gradlew.bat -I ../scripts/short-path.gradle app:assembleDebug -x lint -x test --configure-on-demand --build-cache -PreactNativeDevServerPort=8081 "-PreactNativeArchitectures=$abi" --max-workers=4
  if ($LASTEXITCODE) { throw 'Android build failed.' }
} finally { Pop-Location }
npx.cmd expo run:android --device $serial --port 8081 --binary android/app/build/outputs/apk/debug/app-debug.apk
if ($LASTEXITCODE) { throw 'Android launch failed.' }
