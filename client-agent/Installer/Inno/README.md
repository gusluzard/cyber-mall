# Instalador de CyberFlow Agent (EXE)

El instalador está pensado para PCs Windows 10 x64 de uso manual: se instala en el perfil del usuario, no necesita permisos de administrador ni tener .NET instalado. Ofrece iniciar el agente con Windows.

## Compilar

1. Instala el SDK de .NET 8 e Inno Setup 6 o 7 en el equipo de desarrollo.
2. Desde PowerShell, ejecuta:

   ```powershell
   .\client-agent\Installer\Inno\build-installer.ps1
   ```

3. El instalador se genera en `client-agent\Installer\Output\CyberFlowAgent-Setup.exe`.

El instalador empaqueta una publicación autocontenida para Windows x64. Al abrir el agente por primera vez, configura la IP del servidor en la LAN y el ID de equipo que existe en el administrador. Esa configuración se guarda en `%LocalAppData%\CyberFlowAgent\client-config.json`.

La cuenta del servidor debe permitir conexiones entrantes al puerto TCP 5000 desde la red local. No se agrega una regla de firewall al equipo cliente: el agente inicia una conexión saliente hacia el servidor.

Si cambia la IP del servidor, edita el archivo de configuración del usuario o borralo antes de volver a abrir el agente para que aparezca el asistente de configuración.
