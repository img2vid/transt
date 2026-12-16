# Trans-T for Windows, GPL-3.0-or-later. Run from PowerShell 7.
# Requires JDK 21, a 64-bit Java 21 runtime, Inno Setup 6 and .NET Framework.
param(
    [Parameter(Mandatory)][string]$RuntimeHome,
    [string]$BuildNumber = 'local'
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
Set-Location $root
$RuntimeHome = (Resolve-Path $RuntimeHome).Path
if (!(Test-Path "$RuntimeHome\bin\javaw.exe")) { throw 'A Windows Java runtime is required.' }
if ($BuildNumber -notmatch '^[a-zA-Z0-9._-]+$') { throw 'Invalid build number.' }
$iscc = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Inno Setup 6\ISCC.exe'
if (!(Test-Path $iscc)) { $iscc = (Get-Command iscc.exe -ErrorAction Stop).Source }
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$app = "$root\build\windows\app"
$dist = "$root\dist"
if (Test-Path $app) { Remove-Item $app -Recurse -Force }
New-Item -ItemType Directory -Force -Path "$app\classes", $dist | Out-Null

# Rebuild into an empty directory. None of the archived .class files are used.
$sourceList = "$root\build\windows\sources.txt"
Get-ChildItem -Path src -Recurse -File -Filter *.java |
    ForEach-Object { '"' + [IO.Path]::GetRelativePath($root, $_.FullName).Replace('\', '/') + '"' } |
    Set-Content -LiteralPath $sourceList -Encoding utf8NoBOM
& javac --release 17 -proc:none -encoding UTF-8 -classpath 'lib/provided/*' -d "$app\classes" "@$sourceList"
if ($LASTEXITCODE -ne 0) { throw 'Studio compilation failed.' }
Get-ChildItem src -Recurse -File -Exclude *.java,*.form,*.class | ForEach-Object {
    $target = Join-Path "$app\classes" ([IO.Path]::GetRelativePath("$root\src", $_.FullName))
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Copy-Item -LiteralPath $_.FullName -Destination $target
}
Copy-Item -Path lib,docs,scripts,Examples -Destination $app -Recurse
Copy-Item -Path Trans-T.html,Plugins.properties,README.md,Features.md,Studio.bat,PDF.bat,ISO-CODES-NOTICE.txt,LGPL-2.1.txt -Destination $app
Copy-Item -Path release\OmegaT-license.txt,release\contributors.txt,release\doc-license.txt,release\libraries.txt,release\changes.txt -Destination $app
Copy-Item -LiteralPath $RuntimeHome -Destination "$app\runtime" -Recurse

# The installed launcher shares its reader file with Studio and PDF. The single-file
# edition carries the same HTML and licence notices as embedded resources.
$flags = @('/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/reference:System.Windows.Forms.dll')
& $csc @flags "/out:$app\Trans-T.exe" "$PSScriptRoot\Reader.cs"
if ($LASTEXITCODE -ne 0) { throw 'Reader launcher compilation failed.' }
$resources = @('Trans-T.html','ISO-CODES-NOTICE.txt','LGPL-2.1.txt','OmegaT-license.txt') |
    ForEach-Object { "/resource:$app\$_,$_" }
& $csc @flags /define:PORTABLE @resources "/out:$dist\Trans-T.exe" "$PSScriptRoot\Reader.cs"
if ($LASTEXITCODE -ne 0) { throw 'Standalone reader compilation failed.' }
& $iscc /Qp "/DBuildNumber=$BuildNumber" "$PSScriptRoot\Trans-T.iss"
if ($LASTEXITCODE -ne 0) { throw 'Setup compilation failed.' }
