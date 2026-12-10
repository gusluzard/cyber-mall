# Distribución de CyberFlow Agent

Para instalar manualmente en los PCs del ciber, usa el instalador EXE de Inno Setup. Es una publicación autocontenida de Windows x64, guarda la configuración por usuario y puede agregarse al inicio de sesión sin permisos de administrador.

Sigue las instrucciones de [Inno Setup](Inno/README.md). El instalador MSI de la carpeta `Installer` es una configuración anterior y no se recomienda: no incluye todos los archivos que produce el agente y sus rutas de publicación no coinciden.

MSI tiene sentido si más adelante se automatizan instalaciones y actualizaciones en muchos PCs mediante una herramienta de administración de Windows. El formato del instalador no determina si se necesita .NET Runtime; la publicación autocontenida incluida aquí lleva su propio runtime.
