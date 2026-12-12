using SocketIOClient;
using System.Globalization;
using System.Text.Json.Nodes;
using System.Windows;
using Application = System.Windows.Application;

namespace CyberFlowAgent;

public sealed class SocketService
{
    private readonly AgentConfig _config;
    private SocketIO? _client;

    public bool IsConnected { get; private set; }
    public DateTime? ConnectedSince { get; private set; }

    public SocketService(AgentConfig config) => _config = config;

    public void ReportMaintenanceUnlock(bool unlocked)
    {
        if (_client is null || !IsConnected) return;
        var eventName = unlocked ? "client:maintenanceUnlock" : "client:maintenanceLock";
        _ = _client.EmitAsync(eventName);
    }

    public async Task ConnectAsync()
    {
        try
        {
            if (!_config.IsValid(out var validationError))
                throw new InvalidOperationException(validationError);

            var hardware = await Task.Run(HardwareInfo.Collect);
            Logger.LogInfo($"Conectando al servidor {_config.ServerUrl} con ID {_config.ClientId}");
            _client = new SocketIO(new Uri(_config.ServerUrl), new SocketIOOptions
            {
                Reconnection = true,
                // Keep retries bounded: very large attempt counts can overflow the
                // delay calculation in SocketIOClient after repeated failures.
                ReconnectionAttempts = 10,
                ReconnectionDelayMax = 5000
            });

            _client.OnConnected += async (_, _) =>
            {
                IsConnected = true;
                ConnectedSince = DateTime.UtcNow;
                Logger.LogInfo("Conexión Socket.IO establecida");
                UpdateUi(() =>
                {
                    MainWindow.Instance?.SetConnectionStatus(true);
                    MainWindow.Instance?.SetServerMessage("Conectado al administrador. Sincronizando sesión…");
                });

                try
                {
                    await _client.EmitAsync("client:register", new object[] { new
                    {
                        pcId = _config.ClientId,
                        hostname = hardware.Hostname,
                        windowsUser = hardware.WindowsUser,
                        processor = hardware.Processor,
                        graphics = hardware.Graphics,
                        memory = hardware.Memory,
                        specs = hardware.Specs
                    } });
                }
                catch (Exception ex)
                {
                    Logger.LogError("No se pudo registrar el equipo en el servidor", ex);
                    UpdateUi(() => MainWindow.Instance?.SetServerMessage("Conectado, pero no se pudo registrar el ID del equipo."));
                }
            };

            _client.OnDisconnected += (_, _) =>
            {
                IsConnected = false;
                ConnectedSince = null;
                Logger.LogInfo("Conexión Socket.IO perdida; se intentará reconectar automáticamente");
                UpdateUi(() =>
                {
                    MainWindow.Instance?.SetConnectionStatus(false);
                    MainWindow.Instance?.SetServerMessage("Conexión perdida. Reintentando…");
                });
            };

            _client.On("client:error", response =>
            {
                var message = ReadString(response.GetValue<JsonNode?>(0), "message") ?? "El servidor rechazó el registro de este equipo.";
                Logger.LogError("Registro rechazado: " + message);
                UpdateUi(() => MainWindow.Instance?.SetServerMessage(message));
                return Task.CompletedTask;
            });

            _client.On("session:state", response =>
            {
                try
                {
                    var state = response.GetValue<JsonNode?>(0);
                    var status = ReadString(state, "estado") ?? "Disponible";
                    var clientName = ReadString(state, "cliente") ?? "Invitado";
                    var tariffs = ReadTariffs(state?["tarifas"]);
                    var elapsed = ReadInt(state, "segundosTranscurridos") ?? 0;
                    var limit = ReadInt(state, "tiempoLimiteSegundos");
                    var paused = ReadBool(state, "pausado");
                    var maintenanceLockState = ReadString(state, "estadoBloqueoMantenimiento") ?? "normal";

                    UpdateUi(() =>
                    {
                        var window = MainWindow.Instance;
                        if (window is null) return;

                        if (status == "Ocupado")
                        {
                            window.RestoreSession(clientName, tariffs, elapsed, paused, limit);
                        }
                        else
                        {
                            window.ClearSession();
                        }

                        window.SetMaintenanceUnlocked(maintenanceLockState == "desbloqueado");
                        if (maintenanceLockState == "desbloqueado")
                            LockScreenService.Unlock();
                        else if (maintenanceLockState == "bloqueado")
                            window.LockForMaintenance();
                        else if (status == "Ocupado" && paused)
                            LockScreenService.Lock(window.SessionTimeText, window.SessionCostText, clientName, _config.ClientId);
                        else
                            LockScreenService.Unlock();
                    });
                }
                catch (Exception ex)
                {
                    Logger.LogError("Error al sincronizar el estado de sesión", ex);
                }
                return Task.CompletedTask;
            });

            _client.On("session:start", response =>
            {
                try
                {
                    var payload = response.GetValue<JsonNode?>(0);
                    var clientName = ReadString(payload, "cliente") ?? "Invitado";
                    var tariffs = ReadTariffs(payload?["tarifas"]);
                    var limit = ReadInt(payload, "tiempoLimiteSegundos");
                    UpdateUi(() =>
                    {
                        MainWindow.Instance?.StartSession(clientName, tariffs, limit);
                        LockScreenService.Unlock();
                    });
                }
                catch (Exception ex) { Logger.LogError("Error al procesar session:start", ex); }
                return Task.CompletedTask;
            });

            _client.On("session:pause", _ =>
            {
                UpdateUi(() => MainWindow.Instance?.PauseSession());
                return Task.CompletedTask;
            });

            _client.On("session:resume", _ =>
            {
                UpdateUi(() => MainWindow.Instance?.ResumeSession());
                return Task.CompletedTask;
            });

            _client.On("session:lock", response =>
            {
                try
                {
                    var payload = response.GetValue<JsonNode?>(0);
                    var amount = ReadString(payload, "cobro") ?? "$0.00";
                    var duration = ReadString(payload, "duracionStr") ?? "";
                    UpdateUi(() => MainWindow.Instance?.EndSession(amount, duration));
                }
                catch (Exception ex) { Logger.LogError("Error al procesar session:lock", ex); }
                return Task.CompletedTask;
            });

            _client.On("maintenance:unlock", _ =>
            {
                UpdateUi(() =>
                {
                    MainWindow.Instance?.SetMaintenanceUnlocked(true);
                    LockScreenService.Unlock();
                });
                return Task.CompletedTask;
            });

            _client.On("maintenance:lock", _ =>
            {
                UpdateUi(() => MainWindow.Instance?.LockForMaintenance());
                return Task.CompletedTask;
            });

            await _client.ConnectAsync();
        }
        catch (Exception ex)
        {
            Logger.LogError("No se pudo conectar con el administrador", ex);
            UpdateUi(() => MainWindow.Instance?.SetServerMessage("No se pudo conectar. Verifica la IP, el puerto 5000 y la red."));
        }
    }

    private static TarifasConfig ReadTariffs(JsonNode? node)
    {
        var tariffs = new TarifasConfig();
        SetDouble(node, value => tariffs.CostoPorMinuto = value, "costoPorMinuto", "CostoPorMinuto");
        SetDouble(node, value => tariffs.CostoMenos15Min = value, "costoMenos15Min", "CostoMenos15Min");
        SetDouble(node, value => tariffs.Costo30Min = value, "costo30Min", "Costo30Min");
        SetDouble(node, value => tariffs.Costo60Min = value, "costo60Min", "Costo60Min");
        return tariffs;
    }

    private static void SetDouble(JsonNode? node, Action<double> setValue, params string[] keys)
    {
        foreach (var key in keys)
        {
            var text = node?[key]?.ToString();
            if (double.TryParse(text, NumberStyles.Any, CultureInfo.InvariantCulture, out var value))
            {
                setValue(value);
                return;
            }
        }
    }

    private static int? ReadInt(JsonNode? node, string key) =>
        int.TryParse(node?[key]?.ToString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var value) ? value : null;

    private static bool ReadBool(JsonNode? node, string key) =>
        bool.TryParse(node?[key]?.ToString(), out var value) && value;

    private static string? ReadString(JsonNode? node, string key) => node?[key]?.ToString();

    private static void UpdateUi(Action action)
    {
        var dispatcher = Application.Current?.Dispatcher;
        if (dispatcher is null) return;
        if (dispatcher.CheckAccess()) action();
        else dispatcher.Invoke(action);
    }
}
