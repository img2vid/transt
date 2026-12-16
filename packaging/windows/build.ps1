# GPL-3.0-or-later. Windows x64 desktop build, PowerShell 7, .NET 10 SDK and Inno Setup.
param([string]$BuildNumber = 'local')
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
Set-Location $root
if ($BuildNumber -notmatch '^[a-zA-Z0-9._-]+$') { throw 'Invalid build number.' }
$iscc = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Inno Setup 6\ISCC.exe'
if (!(Test-Path $iscc)) { $iscc = (Get-Command iscc.exe -ErrorAction Stop).Source }
$app = "$root\build\windows\app"
$dist = "$root\dist"
$project = "$PSScriptRoot\Desktop\Trans-T.csproj"
if (Test-Path $app) { Remove-Item $app -Recurse -Force }
New-Item -ItemType Directory -Force -Path $app,$dist | Out-Null
# Generate a standard PNG-compressed Windows icon from the actual logo.
Add-Type -AssemblyName System.Drawing
$source = [System.Drawing.Image]::FromFile("$root\branding\logo.jpg")
$bitmap = [System.Drawing.Bitmap]::new(128,128)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.Clear([System.Drawing.Color]::White)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.DrawImage($source,0,0,128,128)
$mem = [System.IO.MemoryStream]::new()
$bitmap.Save($mem,[System.Drawing.Imaging.ImageFormat]::Png)
$bytes = $mem.ToArray()
$icon = [System.IO.BinaryWriter]::new([System.IO.File]::Create("$PSScriptRoot\Desktop\Trans-T.ico"))
try {
    $icon.Write([uint16]0); $icon.Write([uint16]1); $icon.Write([uint16]1)
    $icon.Write([byte]128); $icon.Write([byte]128); $icon.Write([byte]0); $icon.Write([byte]0)
    $icon.Write([uint16]1); $icon.Write([uint16]32); $icon.Write([uint32]$bytes.Length); $icon.Write([uint32]22); $icon.Write($bytes)
} finally { $icon.Dispose(); $mem.Dispose(); $graphics.Dispose(); $bitmap.Dispose(); $source.Dispose() }
dotnet restore $project -r win-x64
$assets = Get-Content "$PSScriptRoot\Desktop\obj\project.assets.json" -Raw | ConvertFrom-Json -AsHashtable
$notices = "$PSScriptRoot\Desktop\ThirdPartyNotices.txt"
'Trans-T third-party notices. See package metadata and licence files below.' | Set-Content $notices -Encoding utf8
foreach ($entry in $assets.libraries.GetEnumerator()) {
    if ($entry.Value.type -ne 'package') { continue }
    Add-Content $notices ("=== " + $entry.Key + " ===")
    foreach ($folder in $assets.packageFolders.Keys) {
        $pkg = Join-Path $folder $entry.Value.path
        if (!(Test-Path $pkg)) { continue }
        Get-ChildItem $pkg -Recurse -File | Where-Object { $_.Name -match '^(licen[cs]e|notice|third.?party.?notice|.*\.nuspec$)' } | ForEach-Object {
            Add-Content $notices ("--- " + $_.Name + " ---")
            Add-Content $notices (Get-Content $_.FullName -Raw)
        }
        break
    }
}
dotnet publish $project -c Release -r win-x64 --self-contained true --no-restore -o $app
if (!(Test-Path "$app\Trans-T.exe")) { throw 'Desktop publish failed.' }
Copy-Item "$app\Trans-T.exe" "$dist\Trans-T.exe" -Force
# Keep the legacy HTML at its old installed location so old users can export
# IndexedDB backups. It is not the desktop data store.
Copy-Item -Path Trans-T.html,README.md,Features.md,ISO-CODES-NOTICE.txt,LGPL-2.1.txt,release\OmegaT-license.txt,release\contributors.txt,$notices -Destination $app
# Keep only the published single-file executable plus required migration and licence files.
Get-ChildItem -LiteralPath $app -File -Filter *.pdb | Remove-Item -Force
Copy-Item -Path branding -Destination $app -Recurse -Force
Copy-Item $notices "$dist\ThirdPartyNotices.txt" -Force
& $iscc /Qp "/DBuildNumber=$BuildNumber" "$PSScriptRoot\Trans-T.iss"
if ($LASTEXITCODE -ne 0) { throw 'Setup compilation failed.' }
Get-Item "$dist\Trans-T.exe","$dist\Trans-T-Setup-x64.exe" | Select-Object Name,Length
