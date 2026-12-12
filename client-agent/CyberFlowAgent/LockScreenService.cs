using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Shapes;
using Application = System.Windows.Application;
using Button = System.Windows.Controls.Button;
using Color = System.Windows.Media.Color;
using ColorConverter = System.Windows.Media.ColorConverter;
using HorizontalAlignment = System.Windows.HorizontalAlignment;
using Panel = System.Windows.Controls.Panel;
using Orientation = System.Windows.Controls.Orientation;
using Brushes = System.Windows.Media.Brushes;
using VerticalAlignment = System.Windows.VerticalAlignment;

namespace CyberFlowAgent;

public static class LockScreenService
{
    private static Window? _lockWindow;
    private static bool _allowClose;

    public static void Lock(string? pausedDuration = null, string? currentAmount = null, string? clientName = null, string? pcId = null)
    {
        Application.Current.Dispatcher.Invoke(() => ShowLockScreen(
            "Sesión pausada",
            "Esta estación está pausada temporalmente.",
            "El administrador reanudará la sesión cuando esté listo.",
            clientName,
            pcId,
            pausedDuration,
            currentAmount));
    }

    public static void LockForMaintenance(string? pausedDuration = null, string? currentAmount = null, string? clientName = null, string? pcId = null)
    {
        Application.Current.Dispatcher.Invoke(() => ShowLockScreen(
            "Estación bloqueada",
            "Acceso suspendido durante mantenimiento.",
            "Un administrador podrá volver a desbloquear este equipo.",
            clientName,
            pcId,
            pausedDuration,
            currentAmount));
    }

    public static void LockWithBill(string amount, string duration)
    {
        Application.Current.Dispatcher.Invoke(() => ShowLockScreen(
            "Sesión finalizada",
            "Gracias por utilizar CyberFlow.",
            "El equipo quedará disponible al iniciar una nueva sesión.",
            null,
            null,
            duration,
            amount,
            finished: true));
    }

    public static void Unlock() => Application.Current.Dispatcher.Invoke(() => _lockWindow?.Hide());

    public static void CloseForShutdown()
    {
        Application.Current.Dispatcher.Invoke(() =>
        {
            _allowClose = true;
            _lockWindow?.Close();
            _lockWindow = null;
        });
    }

    private static void ShowLockScreen(
        string title,
        string subtitle,
        string footer,
        string? clientName,
        string? pcId,
        string? duration,
        string? amount,
        bool finished = false)
    {
        EnsureWindow();

        var content = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
        content.Children.Add(BuildBrandHeader());
        content.Children.Add(BuildStatus(title, subtitle, finished));

        var details = new UniformGrid { Columns = 2, Margin = new Thickness(0, 28, 0, 0) };
        var metricCount = 0;
        if (!string.IsNullOrWhiteSpace(clientName)) { AddMetric(details, "CLIENTE", clientName); metricCount++; }
        if (!string.IsNullOrWhiteSpace(pcId)) { AddMetric(details, "ESTACIÓN", pcId); metricCount++; }
        if (!string.IsNullOrWhiteSpace(duration)) { AddMetric(details, "TIEMPO", duration); metricCount++; }
        if (!string.IsNullOrWhiteSpace(amount)) { AddMetric(details, finished ? "TOTAL" : "COSTO ACTUAL", amount, highlight: true); metricCount++; }
        details.Rows = Math.Max(1, (int)Math.Ceiling(metricCount / 2d));
        content.Children.Add(details);

        content.Children.Add(new TextBlock
        {
            Text = footer,
            Foreground = Brush("#9AA9BE"),
            FontSize = 14,
            TextAlignment = TextAlignment.Center,
            Margin = new Thickness(0, 24, 0, 20)
        });
        content.Children.Add(BuildActions());

        var card = new Border
        {
            Width = 760,
            Padding = new Thickness(42, 36, 42, 32),
            CornerRadius = new CornerRadius(24),
            Background = Brush("#111D31"),
            BorderBrush = Brush("#263750"),
            BorderThickness = new Thickness(1),
            Child = content,
            Effect = new System.Windows.Media.Effects.DropShadowEffect
            {
                Color = Colors.Black,
                BlurRadius = 40,
                ShadowDepth = 12,
                Opacity = 0.35
            }
        };

        var background = new Grid
        {
            Background = new LinearGradientBrush(
                Color.FromRgb(7, 13, 25), Color.FromRgb(14, 31, 48), 35),
            Children = { card }
        };
        card.HorizontalAlignment = HorizontalAlignment.Center;
        card.VerticalAlignment = VerticalAlignment.Center;
        _lockWindow!.Content = background;
        _lockWindow.Show();
        _lockWindow.Activate();
    }

    private static UIElement BuildBrandHeader()
    {
        var row = new DockPanel { LastChildFill = true };
        var mark = new Border
        {
            Width = 42,
            Height = 42,
            CornerRadius = new CornerRadius(13),
            Background = new LinearGradientBrush(Brush("#21B5A5").Color, Brush("#2779D8").Color, 35),
            Child = new TextBlock
            {
                Text = "C",
                FontSize = 24,
                FontWeight = FontWeights.Bold,
                Foreground = Brushes.White,
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
                TextAlignment = TextAlignment.Center
            }
        };
        DockPanel.SetDock(mark, Dock.Left);
        row.Children.Add(mark);

        var brand = new StackPanel { Margin = new Thickness(12, 1, 0, 0), VerticalAlignment = VerticalAlignment.Center };
        brand.Children.Add(new TextBlock { Text = "CyberFlow", FontSize = 17, FontWeight = FontWeights.SemiBold, Foreground = Brushes.White });
        brand.Children.Add(new TextBlock { Text = "CONTROL DE ESTACIONES", FontSize = 9, FontWeight = FontWeights.SemiBold, Foreground = Brush("#7F91A9"), Margin = new Thickness(0, 3, 0, 0) });
        row.Children.Add(brand);
        return row;
    }

    private static UIElement BuildStatus(string title, string subtitle, bool finished)
    {
        var section = new StackPanel { HorizontalAlignment = HorizontalAlignment.Center, Margin = new Thickness(0, 28, 0, 0) };
        var badge = new Border
        {
            CornerRadius = new CornerRadius(20),
            Padding = new Thickness(12, 6, 12, 6),
            Background = Brush(finished ? "#173A34" : "#3B2D19"),
            HorizontalAlignment = HorizontalAlignment.Center,
            Child = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Children =
                {
                    new Ellipse { Width = 7, Height = 7, Fill = Brush(finished ? "#4ADEA4" : "#F2B95E"), Margin = new Thickness(0, 0, 8, 0), VerticalAlignment = VerticalAlignment.Center },
                    new TextBlock { Text = finished ? "SESIÓN CERRADA" : "ESTACIÓN BLOQUEADA", FontSize = 10, FontWeight = FontWeights.Bold, Foreground = Brush(finished ? "#72E2B7" : "#F5C873"), VerticalAlignment = VerticalAlignment.Center }
                }
            }
        };
        section.Children.Add(badge);
        section.Children.Add(new TextBlock
        {
            Text = title,
            FontSize = 32,
            FontWeight = FontWeights.Bold,
            Foreground = Brushes.White,
            TextAlignment = TextAlignment.Center,
            Margin = new Thickness(0, 16, 0, 0)
        });
        section.Children.Add(new TextBlock
        {
            Text = subtitle,
            FontSize = 15,
            Foreground = Brush("#9AA9BE"),
            TextAlignment = TextAlignment.Center,
            Margin = new Thickness(0, 8, 0, 0)
        });
        return section;
    }

    private static void AddMetric(Panel parent, string label, string value, bool highlight = false)
    {
        var panel = new StackPanel { Margin = new Thickness(5), Background = Brush("#0C1728") };
        var card = new Border
        {
            CornerRadius = new CornerRadius(12),
            Padding = new Thickness(16, 13, 16, 13),
            Background = Brush("#0C1728"),
            Child = panel
        };
        panel.Children.Add(new TextBlock { Text = label, FontSize = 9, FontWeight = FontWeights.Bold, Foreground = Brush("#8092AA") });
        panel.Children.Add(new TextBlock
        {
            Text = value,
            FontSize = 17,
            FontWeight = FontWeights.SemiBold,
            Foreground = highlight ? Brush("#8EE6B6") : Brush("#E7EDF6"),
            Margin = new Thickness(0, 5, 0, 0),
            TextTrimming = TextTrimming.CharacterEllipsis
        });
        parent.Children.Add(card);
    }

    private static UIElement BuildActions()
    {
        var actions = new StackPanel { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Center };
        var unlock = CreateButton("Desbloquear para mantenimiento", "#2563EB", "#FFFFFF", 250);
        unlock.Click += OnMaintenanceUnlock;
        var exit = CreateButton("Cerrar agente", "#17243A", "#D8E1EF", 150);
        exit.BorderBrush = Brush("#34445D");
        exit.BorderThickness = new Thickness(1);
        exit.Margin = new Thickness(10, 0, 0, 0);
        exit.Click += OnAuthenticatedExit;
        actions.Children.Add(unlock);
        actions.Children.Add(exit);
        return actions;
    }

    private static Button CreateButton(string label, string background, string foreground, double width) => new()
    {
        Content = label,
        Width = width,
        Height = 44,
        Background = Brush(background),
        Foreground = Brush(foreground),
        BorderThickness = new Thickness(0),
        FontSize = 13,
        FontWeight = FontWeights.SemiBold,
        Cursor = System.Windows.Input.Cursors.Hand
    };

    private static void OnMaintenanceUnlock(object sender, RoutedEventArgs e)
    {
        var dialog = new UnlockWindow { Owner = _lockWindow };
        if (dialog.ShowDialog() == true)
        {
            MainWindow.Instance?.SetMaintenanceUnlocked(true, reportToServer: true);
            Unlock();
        }
    }

    private static void OnAuthenticatedExit(object sender, RoutedEventArgs e)
    {
        var dialog = new ExitConfirmationWindow { Owner = _lockWindow };
        if (dialog.ShowDialog() != true) return;

        if (Application.Current.MainWindow is MainWindow mainWindow)
            mainWindow.ShutdownAfterAuthentication();
        else
            Application.Current.Shutdown();
    }

    private static void EnsureWindow()
    {
        if (_lockWindow is not null) return;

        _allowClose = false;
        _lockWindow = new Window
        {
            WindowStyle = WindowStyle.None,
            ResizeMode = ResizeMode.NoResize,
            Topmost = true,
            ShowInTaskbar = false,
            Background = Brush("#070D19"),
            WindowState = WindowState.Maximized,
            WindowStartupLocation = WindowStartupLocation.Manual
        };
        _lockWindow.Closing += (_, args) =>
        {
            if (!_allowClose) args.Cancel = true;
        };

        _lockWindow.SourceInitialized += (_, _) =>
        {
            var handle = new WindowInteropHelper(_lockWindow).Handle;
            var exStyle = (long)GetWindowLongPtr(handle, GWL_EXSTYLE);
            SetWindowLongPtr(handle, GWL_EXSTYLE, new IntPtr(exStyle | WS_EX_TOOLWINDOW));
        };
    }

    private static SolidColorBrush Brush(string color) => new((Color)ColorConverter.ConvertFromString(color));

    private const int GWL_EXSTYLE = -20;
    private const int WS_EX_TOOLWINDOW = 0x00000080;

    [DllImport("user32.dll")]
    private static extern IntPtr SetWindowLongPtr(IntPtr hWnd, int nIndex, IntPtr dwNewLong);
    [DllImport("user32.dll")]
    private static extern IntPtr GetWindowLongPtr(IntPtr hWnd, int nIndex);
}
