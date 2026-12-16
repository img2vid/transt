# Disposable Windows CI environment: browser regression and actual desktop SQLite bridge.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
Set-Location $root
$install = Join-Path $env:RUNNER_TEMP 'Trans-T install test'
$log = Join-Path $env:RUNNER_TEMP 'setup.log'
function Invoke-TestProcess([string]$File, [string]$Arguments) {
    $child = Start-Process -FilePath $File -ArgumentList $Arguments -PassThru
    if (!$child.WaitForExit(180000)) {
        $child.Kill()
        throw "Timed out running $File"
    }
    if ($child.ExitCode -ne 0) { throw "$File failed with code $($child.ExitCode)." }
}
Invoke-TestProcess "$root\dist\Trans-T.exe" '--self-test'
try {
    Invoke-TestProcess "$root\dist\Trans-T-Setup-x64.exe" ('/VERYSILENT /SP- /SUPPRESSMSGBOXES /NORESTART /DIR="' + $install + '" /LOG="' + $log + '"')
} catch {
    if (Test-Path $log) { Get-Content $log -Tail 40 }
    throw
}
Invoke-TestProcess "$install\Trans-T.exe" '--self-test'
if ((Get-FileHash "$install\Trans-T.html").Hash -ne (Get-FileHash 'Trans-T.html').Hash) { throw 'Legacy migration reader changed.' }
foreach ($name in 'runtime','classes','lib','docs','scripts','Studio.bat','PDF.bat','Plugins.properties') {
    if (Test-Path -LiteralPath (Join-Path $install $name)) { throw "Obsolete component was bundled: $name" }
}
foreach ($name in 'Trans-T.exe','Trans-T.html','branding\logo.jpg','OmegaT-license.txt','ISO-CODES-NOTICE.txt','LGPL-2.1.txt','ThirdPartyNotices.txt') {
    if (!(Test-Path -LiteralPath (Join-Path $install $name))) { throw "Required component missing: $name" }
}
$programs = [Environment]::GetFolderPath('Programs')
if (!(Test-Path -LiteralPath "$programs\Trans-T\Trans-T.lnk")) { throw 'Missing Start menu shortcut.' }
& node "$PSScriptRoot\check-reader.cjs" "$install\Trans-T.html"
if ($LASTEXITCODE -ne 0) { throw 'Reader regression test failed.' }
Invoke-TestProcess "$install\unins000.exe" '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART'
if (Test-Path "$install\Trans-T.exe") { throw 'Uninstallation left the reader in place.' }
Write-Host 'Standalone and installed desktop SQLite bridge, browser fallback and uninstallation passed.'
