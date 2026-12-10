#define MyAppName "CyberFlow Agent"
#define MyAppVersion "1.1.0"
#define PublishDir "..\..\CyberFlowAgent\bin\Release\net8.0-windows\win-x64\publish"

[Setup]
AppId={{69C25DE7-4FE0-4BDC-9B4F-3071C23661A0}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
DefaultDirName={localappdata}\Programs\CyberFlowAgent
DefaultGroupName=CyberFlow Agent
UninstallDisplayIcon={app}\CyberFlowAgent.exe
OutputDir=..\Output
OutputBaseFilename=CyberFlowAgent-Setup
Compression=lzma2
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
WizardStyle=modern

[Tasks]
Name: "startwithwindows"; Description: "Iniciar CyberFlow Agent al iniciar Windows"; GroupDescription: "Opciones de inicio:"; Flags: checkedonce

[Files]
Source: "{#PublishDir}\CyberFlowAgent.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\..\CyberFlowAgent\client-config.json"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\CyberFlow Agent"; Filename: "{app}\CyberFlowAgent.exe"; WorkingDir: "{app}"
Name: "{userstartup}\CyberFlow Agent"; Filename: "{app}\CyberFlowAgent.exe"; WorkingDir: "{app}"; Tasks: startwithwindows

[Run]
Filename: "{app}\CyberFlowAgent.exe"; Description: "Abrir CyberFlow Agent"; Flags: postinstall nowait skipifsilent
