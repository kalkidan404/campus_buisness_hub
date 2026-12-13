$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"
$e2eDir = Join-Path $root "tests\e2e"
$screenshotDir = "C:\Users\hp\.gemini\antigravity\brain\6a3d75f3-44e4-4f44-bc9b-b9bed061f66f\e2e_screenshots"
New-Item -ItemType Directory -Force -Path $screenshotDir | Out-Null

$backendProc = Start-Process -FilePath (Join-Path $backendDir ".venv\Scripts\python.exe") `
  -ArgumentList "-m", "flask", "--app", "wsgi:app", "run", "--host=127.0.0.1", "--port=5000" `
  -WorkingDirectory $backendDir -PassThru -WindowStyle Hidden

$frontendProc = Start-Process -FilePath "npm.cmd" `
  -ArgumentList "run", "dev", "--", "--port", "5173" `
  -WorkingDirectory $frontendDir -PassThru -WindowStyle Hidden

try {
  $ready = $false
  for ($i = 0; $i -lt 30; $i++) {
    try {
      $b = Invoke-WebRequest -Uri "http://127.0.0.1:5000/api/v1/health" -UseBasicParsing -TimeoutSec 2
      $f = Invoke-WebRequest -Uri "http://localhost:5173/" -UseBasicParsing -TimeoutSec 2
      if ($b.StatusCode -eq 200 -and $f.StatusCode -eq 200) {
        $ready = $true
        break
      }
    } catch {
      Start-Sleep -Seconds 1
    }
  }
  if (-not $ready) {
    throw "Backend or Frontend server failed to become ready within 30s."
  }

  Push-Location $e2eDir
  & npx playwright test --reporter=list
  $pwExit = $LASTEXITCODE
  Pop-Location

  if ($pwExit -ne 0) {
    exit $pwExit
  }

  & (Join-Path $backendDir ".venv\Scripts\python.exe") (Join-Path $e2eDir "verify_db_persistence.py")
  exit $LASTEXITCODE
} finally {
  if ($frontendProc -and !$frontendProc.HasExited) { Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue }
  if ($backendProc -and !$backendProc.HasExited) { Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue }
}
