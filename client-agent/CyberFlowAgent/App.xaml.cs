using System.Windows;
using Application = System.Windows.Application;
using MessageBox = System.Windows.MessageBox;

namespace CyberFlowAgent;

public partial class App : Application
{
    private SocketService? _socketService;
    private TrayIconService? _trayIconService;
    private MainWindow? _mainWindow;

    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        ShutdownMode = ShutdownMode.OnExplicitShutdown;

        try
        {
            var config = AgentConfig.Load();
            if (config.NeedsSetup || !config.IsValid(out _))
            {
                var setup = new SetupDialog(config);
                if (setup.ShowDialog() != true || setup.SavedConfig is null)
                {
                    Shutdown();
                    return;
                }
                config = setup.SavedConfig;
            }

            _mainWindow = new MainWindow(config.ClientId);
            MainWindow = _mainWindow;
            _socketService = new SocketService(config);
            _mainWindow.MaintenanceUnlockChanged += _socketService.ReportMaintenanceUnlock;
            _trayIconService = new TrayIconService(_mainWindow);
            _ = _socketService.ConnectAsync();
        }
        catch (Exception ex)
        {
            Logger.LogError("No se pudo iniciar CyberFlow Agent", ex);
            MessageBox.Show(
                $"No se pudo iniciar CyberFlow Agent. Revisa el registro en %LocalAppData%\\CyberFlowAgent\\agent.log.\n\n{ex.Message}",
                "Error al iniciar",
                MessageBoxButton.OK,
                MessageBoxImage.Error);
            Shutdown();
        }
    }

    protected override void OnExit(ExitEventArgs e)
    {
        _trayIconService?.Dispose();
        base.OnExit(e);
    }
}
