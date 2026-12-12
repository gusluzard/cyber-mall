using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows;
using WinForms = System.Windows.Forms;
using Application = System.Windows.Application;
using Point = System.Drawing.Point;

namespace CyberFlowAgent;

public sealed class TrayIconService : IDisposable
{
    private readonly MainWindow _mainWindow;
    private readonly WinForms.NotifyIcon _notifyIcon;
    private readonly Icon _icon;

    public TrayIconService(MainWindow mainWindow)
    {
        _mainWindow = mainWindow;
        _icon = CreateCyberFlowIcon();
        _notifyIcon = new WinForms.NotifyIcon
        {
            Icon = _icon,
            Text = "CyberFlow Agent",
            Visible = true,
            ContextMenuStrip = CreateContextMenu()
        };
        _notifyIcon.MouseClick += OnMouseClick;
        _mainWindow.PropertyChanged += (_, _) => UpdateTooltip();
        UpdateTooltip();
    }

    private WinForms.ContextMenuStrip CreateContextMenu()
    {
        var menu = new WinForms.ContextMenuStrip();
        menu.Items.Add("Abrir CyberFlow", null, (_, _) => OnUi(_mainWindow.ShowTrayPopup));
        menu.Items.Add("Bloquear para mantenimiento", null, (_, _) => OnUi(() => _mainWindow.LockForMaintenance(reportToServer: true)));
        menu.Items.Add(new WinForms.ToolStripSeparator());
        menu.Items.Add("Salir", null, (_, _) => OnUi(_mainWindow.RequestAuthenticatedExit));
        return menu;
    }

    private void OnMouseClick(object? sender, WinForms.MouseEventArgs e)
    {
        if (e.Button == WinForms.MouseButtons.Left)
            OnUi(_mainWindow.ToggleTrayPopup);
    }

    private static void OnUi(Action action)
    {
        var dispatcher = Application.Current?.Dispatcher;
        if (dispatcher is null) return;
        if (dispatcher.CheckAccess()) action();
        else dispatcher.BeginInvoke(action);
    }

    private void UpdateTooltip()
    {
        var state = _mainWindow.StatusText;
        var time = $"{_mainWindow.TimeDisplayLabel.Trim()} {_mainWindow.TimeDisplayText}";
        var balance = _mainWindow.HasSession ? $" · {_mainWindow.SessionCostText}" : string.Empty;
        var tooltip = $"CyberFlow · {state} · {_mainWindow.PcIdText} · {time}{balance}";
        _notifyIcon.Text = tooltip.Length <= 63 ? tooltip : tooltip[..63];
    }

    private static Icon CreateCyberFlowIcon()
    {
        using var bitmap = new Bitmap(32, 32);
        using (var graphics = Graphics.FromImage(bitmap))
        {
            graphics.SmoothingMode = SmoothingMode.AntiAlias;
            graphics.Clear(Color.Transparent);
            using var background = new SolidBrush(Color.FromArgb(24, 170, 151));
            graphics.FillRoundedRectangle(background, new Rectangle(1, 1, 30, 30), 8);
            using var bolt = new SolidBrush(Color.FromArgb(210, 245, 95));
            graphics.FillPolygon(bolt, new[]
            {
                new Point(18, 4), new Point(9, 18), new Point(15, 18),
                new Point(13, 28), new Point(24, 13), new Point(18, 13)
            });
        }

        var handle = bitmap.GetHicon();
        try { return (Icon)Icon.FromHandle(handle).Clone(); }
        finally { DestroyIcon(handle); }
    }

    public void Dispose()
    {
        _notifyIcon.Visible = false;
        _notifyIcon.Dispose();
        _icon.Dispose();
    }

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool DestroyIcon(IntPtr handle);
}

internal static class GraphicsExtensions
{
    public static void FillRoundedRectangle(this Graphics graphics, Brush brush, Rectangle bounds, int radius)
    {
        var diameter = radius * 2;
        using var path = new GraphicsPath();
        path.AddArc(bounds.X, bounds.Y, diameter, diameter, 180, 90);
        path.AddArc(bounds.Right - diameter, bounds.Y, diameter, diameter, 270, 90);
        path.AddArc(bounds.Right - diameter, bounds.Bottom - diameter, diameter, diameter, 0, 90);
        path.AddArc(bounds.X, bounds.Bottom - diameter, diameter, diameter, 90, 90);
        path.CloseFigure();
        graphics.FillPath(brush, path);
    }
}
