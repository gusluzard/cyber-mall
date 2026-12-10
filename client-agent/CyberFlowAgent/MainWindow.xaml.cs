using System.ComponentModel;
using System.Globalization;
using System.Media;
using System.Windows;
using System.Windows.Input;
using System.Windows.Threading;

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
    private bool _isMinimized;
    private TarifasConfig _tarifas = new();

    private string _statusText = "Desconectado";
    public string StatusText { get => _statusText; set { _statusText = value; OnPropertyChanged(nameof(StatusText)); } }

    private string _pcIdText = "-";
    public string PcIdText { get => _pcIdText; set { _pcIdText = value; OnPropertyChanged(nameof(PcIdText)); } }

    private string _durationText = "00:00:00";
    public string DurationText { get => _durationText; set { _durationText = value; OnPropertyChanged(nameof(DurationText)); } }

    private string _serverMessageText = "Esperando conexión con el servidor…";
    public string ServerMessageText { get => _serverMessageText; set { _serverMessageText = value; OnPropertyChanged(nameof(ServerMessageText)); } }

    private string _clientNameText = "Invitado";
    public string ClientNameText { get => _clientNameText; set { _clientNameText = value; OnPropertyChanged(nameof(ClientNameText)); } }

    private string _sessionTimeText = "00:00:00";
    public string SessionTimeText { get => _sessionTimeText; set { _sessionTimeText = value; OnPropertyChanged(nameof(SessionTimeText)); } }

    private string _sessionCostText = "$0.00";
    public string SessionCostText { get => _sessionCostText; set { _sessionCostText = value; OnPropertyChanged(nameof(SessionCostText)); } }

    private string _sessionRemainingText = "Sin límite";
    public string SessionRemainingText { get => _sessionRemainingText; set { _sessionRemainingText = value; OnPropertyChanged(nameof(SessionRemainingText)); } }

    private bool _isInSession;
    public bool IsInSession { get => _isInSession; set { _isInSession = value; OnPropertyChanged(nameof(IsInSession)); } }

    private bool _hasSession;
    public bool HasSession { get => _hasSession; set { _hasSession = value; OnPropertyChanged(nameof(HasSession)); } }

    public bool IsMinimized
    {
        get => _isMinimized;
        set { _isMinimized = value; OnPropertyChanged(nameof(IsMinimized)); }
    }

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

    private void OnMinimizeClick(object sender, RoutedEventArgs e)
    {
        IsMinimized = !IsMinimized;
        Height = IsMinimized ? 60 : 420;
    }

    private void TitleBar_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            OnMinimizeClick(sender, e);
            return;
        }

        if (e.ButtonState == MouseButtonState.Pressed)
        {
            try { DragMove(); } catch (InvalidOperationException) { }
        }
    }

    protected override void OnSourceInitialized(EventArgs e)
    {
        base.OnSourceInitialized(e);
        const int margin = 16;
        var workArea = SystemParameters.WorkArea;
        Left = workArea.Right - Width - margin;
        Top = workArea.Top + margin;
    }

    private void Window_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ButtonState == MouseButtonState.Pressed)
        {
            try { DragMove(); } catch (InvalidOperationException) { }
        }
    }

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
        _sessionStartUtc = DateTime.UtcNow;
        IsInSession = true;
        ServerMessageText = "Sesión activa";
        UpdateSessionDisplay();
        LockScreenService.Unlock();
    }

    public void ClearSession()
    {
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
        var confirm = new ExitConfirmationWindow { Owner = this };
        if (confirm.ShowDialog() == true) Application.Current.Shutdown();
    }

    private void OnPropertyChanged(string propertyName) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
}
