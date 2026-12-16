# Test setup and removal in a disposable Windows CI environment.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
Set-Location $root
$install = Join-Path $env:RUNNER_TEMP 'Trans-T install test'
$log = Join-Path $env:RUNNER_TEMP 'setup.log'
$sample = Join-Path $env:RUNNER_TEMP 'Trans-T sample.pdf'
function Invoke-TestProcess([string]$File, [string]$Arguments) {
    $child = Start-Process -FilePath $File -ArgumentList $Arguments -PassThru
    if (!$child.WaitForExit(180000)) {
        $child.Kill()
        throw "Timed out running $File"
    }
    if ($child.ExitCode -ne 0) { throw "$File failed with code $($child.ExitCode)." }
}
$original = (Get-FileHash 'Trans-T.html').Hash
Invoke-TestProcess "$root\dist\Trans-T.exe" '--self-test'
$reader = "$env:LOCALAPPDATA\Trans-T\Reader\Trans-T.html"
if ((Get-FileHash $reader).Hash -ne $original) { throw 'The standalone reader has different contents.' }
try {
    Invoke-TestProcess "$root\dist\Trans-T-Setup-x64.exe" ('/VERYSILENT /SP- /SUPPRESSMSGBOXES /NORESTART /DIR="' + $install + '" /LOG="' + $log + '"')
} catch {
    if (Test-Path $log) { Get-Content $log -Tail 40 }
    throw
}
Invoke-TestProcess "$install\Trans-T.exe" '--self-test'
if ((Get-FileHash "$install\Trans-T.html").Hash -ne $original) { throw 'The installed reader changed.' }
foreach ($name in 'runtime\bin\javaw.exe','Plugins.properties','OmegaT-license.txt','lib\licenses','classes\org\omegat\Main.class') {
    if (!(Test-Path -LiteralPath "$install\$name")) { throw "Setup omitted $name" }
}
$programs = [Environment]::GetFolderPath('Programs')
foreach ($name in 'Trans-T','Trans-T Studio','Trans-T PDF') {
    if (!(Test-Path -LiteralPath "$programs\Trans-T\$name.lnk")) { throw "Missing Start menu shortcut for $name" }
}
& node "$PSScriptRoot\check-reader.cjs" "$install\Trans-T.html"
if ($LASTEXITCODE -ne 0) { throw 'Browser test failed.' }
Copy-Item 'test\data\filters\pdf\file-PdfFilter.pdf' $sample
Push-Location $install
try {
    $cp = 'classes;lib\provided\*'
    & .\runtime\bin\java.exe -cp $cp org.omegat.Main --help
    if ($LASTEXITCODE -ne 0) { throw 'Studio failed to load.' }
    & .\runtime\bin\java.exe -cp $cp org.omegat.TransT --extract "$sample"
    if ($LASTEXITCODE -ne 0 -or (Get-Content "$sample.txt" -Raw) -notmatch 'This is some text') {
        throw 'PDF text extraction failed.'
    }
} finally { Pop-Location }
Write-Host 'Installed Studio and PDF passed with the bundled runtime.'
Invoke-TestProcess "$install\unins000.exe" '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART'
if (Test-Path "$install\Trans-T.exe") { throw 'Uninstallation left the reader in place.' }
Write-Host 'Installed, checked, and uninstalled Trans-T.'
