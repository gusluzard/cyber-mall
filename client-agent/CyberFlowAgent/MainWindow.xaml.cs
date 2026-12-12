using System.ComponentModel;
using System.Globalization;
using System.Media;
using System.Windows;
using System.Windows.Threading;
using Application = System.Windows.Application;

namespace CyberFlowAgent;

public partial class MainWindow : Window, INotifyPropertyChanged
{
    public static MainWindow? Instance { get; private set; }

    private readonly DispatcherTimer _timer;
    private DateTime? _connectedSince;
    private DateTime? _sessionStartUtc;
    private int _accumulatedSessionSeconds;
    private int? _timeLimitSeconds;
    private bool _expirationNotified;
    private bool _isMaintenanceUnlocked;
    private bool _authorizedShutdown;
    private bool _exitPromptOpen;
    private TarifasConfig _tarifas = new();

    private string _statusText = "Desconectado";
    public string StatusText { get => _statusText; set { _statusText = value; OnPropertyChanged(nameof(StatusText)); } }

    private string _pcIdText = "-";
    public string PcIdText { get => _pcIdText; set { _pcIdText = value; OnPropertyChanged(nameof(PcIdText)); } }

    private string _durationText = "00:00:00";
    public string DurationText { get => _durationText; set { _durationText = value; OnPropertyChanged(nameof(DurationText)); OnPropertyChanged(nameof(TimeDisplayText)); } }
    public string TimeDisplayLabel => HasSession
        ? (_timeLimitSeconds is null ? "Sesión: " : "Restante: ")
        : "Conectado: ";
    public string TimeDisplayText => HasSession
        ? (_timeLimitSeconds is null ? SessionTimeText : SessionRemainingText)
        : DurationText;

    private string _serverMessageText = "Esperando conexión con el servidor…";
    public string ServerMessageText { get => _serverMessageText; set { _serverMessageText = value; OnPropertyChanged(nameof(ServerMessageText)); } }

    private string _clientNameText = "Invitado";
    public string ClientNameText { get => _clientNameText; set { _clientNameText = value; OnPropertyChanged(nameof(ClientNameText)); } }

    private string _sessionTimeText = "00:00:00";
    public string SessionTimeText { get => _sessionTimeText; set { _sessionTimeText = value; OnPropertyChanged(nameof(SessionTimeText)); if (_timeLimitSeconds is null) OnPropertyChanged(nameof(TimeDisplayText)); } }

    private string _sessionCostText = "$0.00";
    public string SessionCostText { get => _sessionCostText; set { _sessionCostText = value; OnPropertyChanged(nameof(SessionCostText)); } }

    private string _sessionRemainingText = "Sin límite";
    public string SessionRemainingText { get => _sessionRemainingText; set { _sessionRemainingText = value; OnPropertyChanged(nameof(SessionRemainingText)); if (_timeLimitSeconds is not null) OnPropertyChanged(nameof(TimeDisplayText)); } }

    private bool _isInSession;
    public bool IsInSession { get => _isInSession; set { _isInSession = value; OnPropertyChanged(nameof(IsInSession)); } }

    private bool _hasSession;
    public bool HasSession { get => _hasSession; set { _hasSession = value; OnPropertyChanged(nameof(HasSession)); OnPropertyChanged(nameof(TimeDisplayLabel)); OnPropertyChanged(nameof(TimeDisplayText)); } }

    public bool IsMaintenanceUnlocked
    {
        get => _isMaintenanceUnlocked;
        private set { _isMaintenanceUnlocked = value; OnPropertyChanged(nameof(IsMaintenanceUnlocked)); }
    }

    public event Action<bool>? MaintenanceUnlockChanged;

    public event PropertyChangedEventHandler? PropertyChanged;

    public MainWindow(string pcId)
    {
        InitializeComponent();
        DataContext = this;
        Instance = this;
        PcIdText = pcId;

        _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
        _timer.Tick += OnTimerTick;
        _timer.Start();
    }

    public void ShowTrayPopup()
    {
        var workArea = SystemParameters.WorkArea;
        Left = workArea.Right - Width - 8;
        Top = workArea.Bottom - Height - 8;
        if (!IsVisible) Show();
        Activate();
    }

    public void ToggleTrayPopup()
    {
        if (IsVisible) Hide();
        else ShowTrayPopup();
    }

    private void OnHideClick(object sender, RoutedEventArgs e) => Hide();

    private void OnTimerTick(object? sender, EventArgs e)
    {
        if (_connectedSince is not null)
        {
            DurationText = FormatClock((int)(DateTime.UtcNow - _connectedSince.Value).TotalSeconds);
        }

        if (!HasSession) return;

        UpdateSessionDisplay();
        if (_timeLimitSeconds is not null && GetCurrentSessionSeconds() >= _timeLimitSeconds && !_expirationNotified)
        {
            _expirationNotified = true;
            SystemSounds.Exclamation.Play();
            ServerMessageText = "El tiempo contratado terminó. Espera indicaciones del administrador.";
        }
    }

    public void StartSession(string clientName, TarifasConfig tarifas, int? timeLimitSeconds)
    {
        SetMaintenanceUnlocked(false);
        ClientNameText = string.IsNullOrWhiteSpace(clientName) ? "Invitado" : clientName;
        _tarifas = tarifas ?? new TarifasConfig();
        _accumulatedSessionSeconds = 0;
        _sessionStartUtc = DateTime.UtcNow;
        _timeLimitSeconds = timeLimitSeconds > 0 ? timeLimitSeconds : null;
        _expirationNotified = false;
        IsInSession = true;
        HasSession = true;
        ServerMessageText = "Sesión activa";
        UpdateSessionDisplay();
    }

    public void RestoreSession(string clientName, TarifasConfig tarifas, int elapsedSeconds, bool paused, int? timeLimitSeconds)
    {
        ClientNameText = string.IsNullOrWhiteSpace(clientName) ? "Invitado" : clientName;
        _tarifas = tarifas ?? new TarifasConfig();
        _accumulatedSessionSeconds = Math.Max(0, elapsedSeconds);
        _sessionStartUtc = paused ? null : DateTime.UtcNow;
        _timeLimitSeconds = timeLimitSeconds > 0 ? timeLimitSeconds : null;
        _expirationNotified = false;
        HasSession = true;
        IsInSession = !paused;
        ServerMessageText = paused ? "Sesión pausada por el administrador" : "Sesión activa";
        UpdateSessionDisplay();
    }

    public void PauseSession()
    {
        if (!IsInSession) return;
        SetMaintenanceUnlocked(false);
        _accumulatedSessionSeconds = GetCurrentSessionSeconds();
        _sessionStartUtc = null;
        IsInSession = false;
        ServerMessageText = "Sesión pausada por el administrador";
        UpdateSessionDisplay();
        LockScreenService.Lock(SessionTimeText, SessionCostText, ClientNameText, PcIdText);
    }

    public void ResumeSession()
    {
        if (!HasSession || IsInSession) return;
        SetMaintenanceUnlocked(false);
        _sessionStartUtc = DateTime.UtcNow;
        IsInSession = true;
        ServerMessageText = "Sesión activa";
        UpdateSessionDisplay();
        LockScreenService.Unlock();
    }

    public void ClearSession()
    {
        SetMaintenanceUnlocked(false);
        IsInSession = false;
        HasSession = false;
        _sessionStartUtc = null;
        _accumulatedSessionSeconds = 0;
        _timeLimitSeconds = null;
        _expirationNotified = false;
        ClientNameText = "Invitado";
        SessionTimeText = "00:00:00";
        SessionCostText = "$0.00";
        SessionRemainingText = "Sin límite";
    }

    public void EndSession(string amount, string duration)
    {
        SetMaintenanceUnlocked(false);
        IsInSession = false;
        HasSession = false;
        _sessionStartUtc = null;
        _accumulatedSessionSeconds = 0;
        _timeLimitSeconds = null;
        _expirationNotified = false;
        ClientNameText = "Invitado";
        SessionTimeText = "00:00:00";
        SessionCostText = "$0.00";
        SessionRemainingText = "Sin límite";
        ServerMessageText = "Sesión terminada. Esperando una nueva sesión.";
        LockScreenService.LockWithBill(amount, duration);
    }

    public void SetConnectionStatus(bool connected)
    {
        StatusText = connected ? "Conectado" : "Desconectado";
        _connectedSince = connected ? DateTime.UtcNow : null;
        if (!connected) DurationText = "00:00:00";
    }

    public void SetServerMessage(string message) => ServerMessageText = message;

    public void SetMaintenanceUnlocked(bool unlocked, bool reportToServer = false)
    {
        IsMaintenanceUnlocked = unlocked;
        if (reportToServer) MaintenanceUnlockChanged?.Invoke(unlocked);
    }

    public void LockForMaintenance(bool reportToServer = false)
    {
        SetMaintenanceUnlocked(false, reportToServer);
        LockScreenService.LockForMaintenance(
            HasSession ? SessionTimeText : null,
            HasSession ? SessionCostText : null,
            HasSession ? ClientNameText : null,
            PcIdText);
    }

    private void OnMaintenanceLockClick(object sender, RoutedEventArgs e) => LockForMaintenance(reportToServer: true);

    private void OnMaintenanceUnlockClick(object sender, RoutedEventArgs e)
    {
        var dialog = new UnlockWindow { Owner = this };
        if (dialog.ShowDialog() == true)
        {
            SetMaintenanceUnlocked(true, reportToServer: true);
            LockScreenService.Unlock();
        }
    }

    private int GetCurrentSessionSeconds()
    {
        var seconds = _accumulatedSessionSeconds;
        if (_sessionStartUtc is not null)
            seconds += Math.Max(0, (int)(DateTime.UtcNow - _sessionStartUtc.Value).TotalSeconds);
        return seconds;
    }

    private void UpdateSessionDisplay()
    {
        var elapsedSeconds = GetCurrentSessionSeconds();
        SessionTimeText = FormatClock(elapsedSeconds);
        SessionCostText = CalcularCosto(elapsedSeconds);

        if (_timeLimitSeconds is null)
        {
            SessionRemainingText = "Sin límite";
            return;
        }

        var remainingSeconds = Math.Max(0, _timeLimitSeconds.Value - elapsedSeconds);
        SessionRemainingText = remainingSeconds == 0 ? "Tiempo agotado" : FormatClock(remainingSeconds);
    }

    private static string FormatClock(int seconds)
    {
        var time = TimeSpan.FromSeconds(Math.Max(0, seconds));
        return $"{(int)time.TotalHours:00}:{time.Minutes:00}:{time.Seconds:00}";
    }

    private string CalcularCosto(int totalSegundos)
    {
        if (totalSegundos <= 0) return "$0.00";
        var minutos = (int)Math.Ceiling(totalSegundos / 60.0);
        var horas = minutos / 60;
        var remMin = minutos % 60;

        double costoRem = 0;
        if (remMin > 0)
        {
            if (remMin < 30) costoRem = Math.Max(_tarifas.CostoMenos15Min, remMin * _tarifas.CostoPorMinuto);
            else if (remMin == 30) costoRem = _tarifas.Costo30Min;
            else costoRem = Math.Max(_tarifas.Costo30Min, remMin * _tarifas.CostoPorMinuto);
            costoRem = Math.Min(_tarifas.Costo60Min, costoRem);
        }

        var total = horas * _tarifas.Costo60Min + costoRem;
        return total.ToString("C2", CultureInfo.GetCultureInfo("en-US"));
    }

    private void OnExitClick(object sender, RoutedEventArgs e)
    {
        RequestAuthenticatedExit();
    }

    private void Window_Closing(object? sender, CancelEventArgs e)
    {
        if (_authorizedShutdown) return;
        e.Cancel = true;
        Hide();
    }

    private void Window_Deactivated(object? sender, EventArgs e)
    {
        Dispatcher.BeginInvoke(new Action(() =>
        {
            if (!IsVisible) return;
            var dialogOpen = Application.Current.Windows
                .OfType<Window>()
                .Any(window => window != this && window.IsVisible && window.Owner == this);
            if (!dialogOpen) Hide();
        }));
    }

    public void RequestAuthenticatedExit()
    {
        if (_exitPromptOpen) return;
        _exitPromptOpen = true;
        try
        {
            if (!IsVisible) ShowTrayPopup();
            var confirm = new ExitConfirmationWindow { Owner = this };
            if (confirm.ShowDialog() == true) ShutdownAfterAuthentication();
        }
        finally
        {
            _exitPromptOpen = false;
        }
    }

    public void ShutdownAfterAuthentication()
    {
        _authorizedShutdown = true;
        LockScreenService.CloseForShutdown();
        Application.Current.Shutdown();
    }

    private void OnPropertyChanged(string propertyName) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
}
