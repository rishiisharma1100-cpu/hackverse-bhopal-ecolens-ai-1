<#
  EcoLens AI - one-click public share launcher.

  What it does:
    1. Makes sure the app is built (installs deps / builds only if missing).
    2. Starts the production preview server on port 5199.
    3. Starts a Cloudflare quick tunnel, giving an HTTPS link that works on any
       phone or laptop (needed for camera access + "Install app").
    4. Writes the live link to dist/share.json so the app itself can show,
       copy and share it from the "Share & install" section.

  Closing this window stops the tunnel and the server. After another device has
  opened the link once, the installed app keeps working offline on that device.
#>

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
try { $Host.UI.RawUI.WindowTitle = 'EcoLens AI - Share Online (keep open)' } catch {}

$Port = 5199
$ShareFile = Join-Path $Root 'dist\share.json'
$PidFile = Join-Path $Root 'tools\cloudflared.pid'
$UrlFile = Join-Path $Root 'tools\public-url.txt'
$CfExe = Join-Path $Root 'tools\cloudflared.exe'
$LogDir = Join-Path $env:TEMP 'ecolens-share'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Write-Step([string]$Text) { Write-Host $Text -ForegroundColor Cyan }
function Write-Ok([string]$Text) { Write-Host $Text -ForegroundColor Green }
function Write-Warn([string]$Text) { Write-Host $Text -ForegroundColor Yellow }
function Write-Err([string]$Text) { Write-Host $Text -ForegroundColor Red }

function Test-Port([int]$TargetPort) {
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $client.Connect('127.0.0.1', $TargetPort)
    return $true
  } catch {
    return $false
  } finally {
    $client.Dispose()
  }
}

function Write-Utf8NoBom([string]$Path, [string]$Text) {
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Text, $encoding)
}

function Save-ShareLink([string]$Url) {
  $payload = '{"url":"' + $Url + '","startedAt":"' + (Get-Date).ToUniversalTime().ToString('o') + '"}'
  Write-Utf8NoBom $ShareFile $payload
  Write-Utf8NoBom $UrlFile $Url
}

Write-Host ''
Write-Host '  ==========================================================' -ForegroundColor DarkGray
Write-Host '   EcoLens AI - public share link' -ForegroundColor White
Write-Host '  ==========================================================' -ForegroundColor DarkGray
Write-Host ''

# ---------------------------------------------------------------- Node runtime
$NodeHome = Join-Path $Root 'runtime\node'
if (-not (Test-Path (Join-Path $NodeHome 'node.exe'))) {
  $NodeHome = Join-Path $env:LOCALAPPDATA 'Programs\nodejs'
}
if (Test-Path (Join-Path $NodeHome 'node.exe')) {
  $env:Path = $NodeHome + ';' + $env:Path
  $NodeExe = Join-Path $NodeHome 'node.exe'
  $NpmCmd = Join-Path $NodeHome 'npm.cmd'
} else {
  $nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    Write-Err 'Node.js was not found. Install Node.js 20+ from https://nodejs.org and run SHARE-ONLINE.cmd again.'
    Write-Host ''
    Read-Host 'Press Enter to close'
    exit 1
  }
  $NodeExe = $nodeCmd.Source
  $npmCmdInfo = Get-Command npm.cmd -ErrorAction SilentlyContinue
  if ($npmCmdInfo) { $NpmCmd = $npmCmdInfo.Source } else { $NpmCmd = 'npm.cmd' }
}

# ------------------------------------------------------------------ Dependencies
$ViteEntry = Join-Path $Root 'node_modules\vite\bin\vite.js'
if (-not (Test-Path $ViteEntry)) {
  Write-Step ' First run: installing dependencies (1-2 minutes)...'
  & $NpmCmd install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) {
    Write-Err ' Dependency install failed. Check your internet connection and try again.'
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# ----------------------------------------------------------------------- Build
if (-not (Test-Path (Join-Path $Root 'dist\index.html'))) {
  Write-Step ' First run: building the installable app...'
  & $NpmCmd run build
  if ($LASTEXITCODE -ne 0) {
    Write-Err ' Build failed. See the messages above.'
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# -------------------------------------------------------------- Preview server
$PreviewProc = $null
if (Test-Port $Port) {
  Write-Ok " App server already running on port $Port - reusing it."
} else {
  Write-Step ' Starting the app server...'
  $previewOut = Join-Path $LogDir 'preview.log'
  $previewErr = Join-Path $LogDir 'preview.err.log'
  $PreviewProc = Start-Process -FilePath $NodeExe `
    -ArgumentList ('"' + $ViteEntry + '" preview --host 0.0.0.0 --port ' + $Port + ' --strictPort') `
    -WorkingDirectory $Root -NoNewWindow -PassThru `
    -RedirectStandardOutput $previewOut -RedirectStandardError $previewErr

  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Port $Port) { $ready = $true; break }
    if ($PreviewProc.HasExited) { break }
  }
  if (-not $ready) {
    Write-Err ' The app server did not start. Details:'
    if (Test-Path $previewErr) { Get-Content $previewErr -Tail 20 | ForEach-Object { Write-Host $_ } }
    if ($PreviewProc -and -not $PreviewProc.HasExited) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }
  Write-Ok " App server ready on port $Port."
}

# ------------------------------------------------------------------ cloudflared
if (-not (Test-Path $CfExe)) {
  Write-Step ' Downloading the secure tunnel helper (one time, ~55 MB)...'
  try {
    Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $CfExe -UseBasicParsing -TimeoutSec 300
  } catch {
    Write-Err ' Could not download the tunnel helper. Check your internet connection.'
    Write-Err (' ' + $_.Exception.Message)
    if ($PreviewProc) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# Reuse an existing tunnel started by this folder, if it is still healthy.
$TunnelProc = $null
$ExistingUrl = ''
if (Test-Path $PidFile) {
  $oldPid = (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
  if ($oldPid -match '^\d+$') {
    $old = Get-Process -Id ([int]$oldPid) -ErrorAction SilentlyContinue
    if ($old -and $old.ProcessName -like 'cloudflared*') {
      if (Test-Path $UrlFile) { $ExistingUrl = (Get-Content $UrlFile -ErrorAction SilentlyContinue | Select-Object -First 1) }
      if ($ExistingUrl -match '^https://') { $TunnelProc = $old }
    }
  }
}

if ($TunnelProc) {
  Write-Ok ' Reusing the tunnel that is already running.'
  Save-ShareLink $ExistingUrl
  $PublicUrl = $ExistingUrl
} else {
  if (Test-Path $PidFile) { Remove-Item $PidFile -Force -ErrorAction SilentlyContinue }
  if (Test-Path $UrlFile) { Remove-Item $UrlFile -Force -ErrorAction SilentlyContinue }
  if (Test-Path $ShareFile) { Remove-Item $ShareFile -Force -ErrorAction SilentlyContinue }

  Write-Step ' Opening a secure public link (10-20 seconds)...'
  $cfOut = Join-Path $LogDir 'cloudflared.log'
  $cfErr = Join-Path $LogDir 'cloudflared.err.log'

  $PublicUrl = ''
  $attempt = 0
  while (-not $PublicUrl -and $attempt -lt 4) {
    $attempt++
    if (Test-Path $cfOut) { Remove-Item $cfOut -Force -ErrorAction SilentlyContinue }
    if (Test-Path $cfErr) { Remove-Item $cfErr -Force -ErrorAction SilentlyContinue }

    $TunnelProc = Start-Process -FilePath $CfExe `
      -ArgumentList ('tunnel --url http://127.0.0.1:' + $Port + ' --no-autoupdate') `
      -WorkingDirectory $Root -NoNewWindow -PassThru `
      -RedirectStandardOutput $cfOut -RedirectStandardError $cfErr
    Set-Content -Path $PidFile -Value $TunnelProc.Id -Encoding ascii

    for ($i = 0; $i -lt 45; $i++) {
      Start-Sleep -Seconds 1
      $text = ''
      if (Test-Path $cfOut) { $text += (Get-Content $cfOut -Raw -ErrorAction SilentlyContinue) }
      if (Test-Path $cfErr) { $text += (Get-Content $cfErr -Raw -ErrorAction SilentlyContinue) }
      $match = [regex]::Match($text, 'https://(?!api\.)[a-z0-9]+(?:-[a-z0-9]+){2,}\.trycloudflare\.com')
      if ($match.Success) { $PublicUrl = $match.Value; break }
      if ($TunnelProc.HasExited) { break }
    }

    if (-not $PublicUrl) {
      if ($TunnelProc -and -not $TunnelProc.HasExited) {
        Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue
      }
      if ($attempt -lt 4) {
        Write-Warn (" Tunnel attempt $attempt failed - retrying...")
        Start-Sleep -Seconds 3
      }
    }
  }

  if (-not $PublicUrl) {
    Write-Err ' The public link could not be created (network/firewall blocked the tunnel).'
    if (Test-Path $cfErr) { Get-Content $cfErr -Tail 15 | ForEach-Object { Write-Host $_ } }
    if ($TunnelProc -and -not $TunnelProc.HasExited) { Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue }
    if ($PreviewProc) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }

  Save-ShareLink $PublicUrl
}

try { Set-Clipboard -Value $PublicUrl } catch {}

# ---------------------------------------------------------------- Ready banner
Write-Host ''
Write-Host '  ==========================================================' -ForegroundColor Green
Write-Host '   YOUR PUBLIC LINK (works on any phone / laptop)' -ForegroundColor Green
Write-Host ''
Write-Host ('   ' + $PublicUrl) -ForegroundColor Yellow
Write-Host ''
Write-Host '   Copied to clipboard. Paste it in WhatsApp or email.' -ForegroundColor Green
Write-Host '  ==========================================================' -ForegroundColor Green
Write-Host ''
Write-Host '  On the other device: open the link, then'
Write-Host '    Android : menu (three dots) -> Install app'
Write-Host '    iPhone  : Share -> Add to Home Screen'
Write-Host '    Laptop  : install icon in Chrome/Edge address bar'
Write-Host ''
Write-Host '  Keep THIS window open while the other device opens the link.'
Write-Host '  The app shows this same link in its "Share & install" section.'
Write-Host ''

Start-Process ('http://127.0.0.1:' + $Port + '/#share') | Out-Null

Write-Host '  Press Ctrl+C (or close this window) to stop sharing.' -ForegroundColor DarkGray
Write-Host ''

# --------------------------------------------------------------- Keep-alive loop
$lastNotice = Get-Date
try {
  while ($true) {
    Start-Sleep -Seconds 3
    if ($TunnelProc.HasExited) {
      Write-Warn ' The public link stopped. Run SHARE-ONLINE.cmd again to get a new link.'
      break
    }
    if ($PreviewProc -and $PreviewProc.HasExited) {
      Write-Warn ' The app server stopped. Run SHARE-ONLINE.cmd again.'
      break
    }
    if (((Get-Date) - $lastNotice).TotalSeconds -ge 60) {
      Write-Host ('  Link live: ' + $PublicUrl + '   (keep this window open)') -ForegroundColor DarkGray
      $lastNotice = Get-Date
    }
  }
} finally {
  Write-Host ''
  Write-Step ' Stopping the public link...'
  if ($TunnelProc -and -not $TunnelProc.HasExited) { Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue }
  if ($PreviewProc -and -not $PreviewProc.HasExited) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
  Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
  Remove-Item $UrlFile -Force -ErrorAction SilentlyContinue
  Remove-Item $ShareFile -Force -ErrorAction SilentlyContinue
  Write-Ok ' Sharing stopped.'
}

Read-Host 'Press Enter to close'
