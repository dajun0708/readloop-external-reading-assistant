$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$markerPath = Join-Path $projectRoot ".edgeone\deepseek-secret-set"

Remove-Item -LiteralPath $markerPath -Force -ErrorAction SilentlyContinue
Set-Location -LiteralPath $projectRoot

Write-Host "ReadLoop DeepSeek API Key setup" -ForegroundColor Cyan
Write-Host "Paste the dedicated API key and press Enter. Input is hidden."

$secureValue = Read-Host -AsSecureString "DeepSeek API Key"
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureValue)

try {
  $plainValue = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  $plainValue = $plainValue.Trim()

  if ($plainValue.Length -lt 20 -or $plainValue -match "\s") {
    throw "The value is not a single continuous API key."
  }

  npx.cmd edgeone makers env set DEEPSEEK_API_KEY $plainValue -e production
  if ($LASTEXITCODE -ne 0) {
    throw "EdgeOne failed to save the environment variable."
  }

  New-Item -ItemType File -Force -Path $markerPath | Out-Null
  Write-Host "DeepSeek key configured successfully." -ForegroundColor Green
}
catch {
  Write-Host $_.Exception.Message -ForegroundColor Red
}
finally {
  if ($pointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  }
  Remove-Variable plainValue, secureValue -ErrorAction SilentlyContinue
  Read-Host "Press Enter to close"
}
