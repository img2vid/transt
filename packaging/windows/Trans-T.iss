; Trans-T for Windows, GPL-3.0-or-later
#ifndef BuildNumber
  #define BuildNumber "local"
#endif

[Setup]
AppId=img2vid.Trans-T
AppName=Trans-T
AppVersion={#BuildNumber}
AppPublisherURL=https://github.com/img2vid/transt
AppSupportURL=https://github.com/img2vid/transt/issues
AppUpdatesURL=https://github.com/img2vid/transt/releases/latest
DefaultDirName={localappdata}\Programs\Trans-T
DefaultGroupName=Trans-T
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
UninstallDisplayIcon={app}\Trans-T.exe
OutputDir=..\..\dist
OutputBaseFilename=Trans-T-Setup-x64
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "..\..\build\windows\app\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Trans-T"; Filename: "{app}\Trans-T.exe"; WorkingDir: "{app}"
Name: "{group}\Trans-T Studio"; Filename: "{app}\runtime\bin\javaw.exe"; Parameters: "-cp ""classes;lib\provided\*"" org.omegat.Main"; WorkingDir: "{app}"
Name: "{group}\Trans-T PDF"; Filename: "{app}\runtime\bin\javaw.exe"; Parameters: "-cp ""classes;lib\provided\*"" org.omegat.TransT"; WorkingDir: "{app}"
Name: "{autodesktop}\Trans-T"; Filename: "{app}\Trans-T.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\Trans-T.exe"; Description: "Open Trans-T in your web browser"; WorkingDir: "{app}"; Flags: postinstall nowait skipifsilent
