using System;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;

namespace CyberFlowAgent
{
    /// <summary>
    /// Service that shows a full‑screen overlay to block the user and optionally displays the session bill.
    /// </summary>
    public static class LockScreenService
    {
        private static Window? _lockWindow;

        /// <summary>
        /// Shows a black overlay indicating the session is paused. Optionally displays current duration and amount.
        /// </summary>
        public static void Lock(string? pausedDuration = null, string? currentAmount = null, string? clientName = null, string? pcId = null)
        {
            Application.Current.Dispatcher.Invoke(() =>
            {
                EnsureWindow();
                var panel = new StackPanel
                {
                    VerticalAlignment = VerticalAlignment.Center,
                    HorizontalAlignment = HorizontalAlignment.Center,
                };

                panel.Children.Add(new TextBlock { Text = "Sesión pausada…", FontSize = 32, Foreground = Brushes.White, Margin = new Thickness(0,0,0,12), TextAlignment = TextAlignment.Center });
                // show client and pc id if provided
                if (!string.IsNullOrEmpty(clientName) || !string.IsNullOrEmpty(pcId))
                {
                    var info = string.Empty;
                    if (!string.IsNullOrEmpty(clientName)) info += $"Cliente: {clientName}";
                    if (!string.IsNullOrEmpty(pcId)) info += (info.Length > 0 ? "    " : "") + $"PC: {pcId}";
                    panel.Children.Add(new TextBlock { Text = info, FontSize = 18, Foreground = Brushes.LightGray, Margin = new Thickness(0,0,0,8) });
                }

                if (!string.IsNullOrEmpty(pausedDuration))
                {
                    panel.Children.Add(new TextBlock { Text = $"Tiempo transcurrido: {pausedDuration}", FontSize = 20, Foreground = Brushes.White, Margin = new Thickness(0,0,0,6) });
                }

                if (!string.IsNullOrEmpty(currentAmount))
                {
                    panel.Children.Add(new TextBlock { Text = $"Costo actual: {currentAmount}", FontSize = 22, Foreground = Brushes.LightGreen, FontWeight = FontWeights.SemiBold, Margin = new Thickness(0,0,0,12) });
                }

                panel.Children.Add(new TextBlock
                {
                    Text = "El administrador reanudará la sesión.",
                    FontSize = 15,
                    Foreground = Brushes.LightGray,
                    Margin = new Thickness(0, 18, 0, 0),
                    TextAlignment = TextAlignment.Center
                });
                _lockWindow!.Content = panel;
                _lockWindow.Show();
            });
        }

        /// <summary>
        /// Hides the overlay, returning control to the desktop.
        /// </summary>
        public static void Unlock()
        {
            Application.Current.Dispatcher.Invoke(() => _lockWindow?.Hide());
        }

        /// <summary>
        /// Shows the overlay with billing details (amount and duration).
        /// </summary>
        public static void LockWithBill(string amount, string duration)
        {
            Application.Current.Dispatcher.Invoke(() =>
            {
                EnsureWindow();
                var amountText = amount.StartsWith("$", StringComparison.Ordinal) ? amount : "$" + amount;
                var panel = new StackPanel
                {
                    VerticalAlignment = VerticalAlignment.Center,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    Children =
                    {
                        new TextBlock { Text = "¡Sesión finalizada!", FontSize = 36, Foreground = Brushes.White, Margin = new Thickness(0,0,0,20), TextAlignment = TextAlignment.Center },
                        new TextBlock { Text = $"Duración: {duration}", FontSize = 24, Foreground = Brushes.White, Margin = new Thickness(0,0,0,10) },
                        new TextBlock { Text = $"Total: {amountText}", FontSize = 28, Foreground = Brushes.LightGreen, FontWeight = FontWeights.Bold },
                        new TextBlock { Text = "El equipo quedará disponible al iniciar la siguiente sesión.", FontSize = 15, Foreground = Brushes.LightGray, Margin = new Thickness(0, 18, 0, 0), TextAlignment = TextAlignment.Center }
                    }
                };
                _lockWindow!.Content = panel;
                _lockWindow.Show();
            });
        }

        // Ensures the lock window exists and is configured as a top‑most, borderless fullscreen window.
        private static void EnsureWindow()
        {
            if (_lockWindow != null) return;

            _lockWindow = new Window
            {
                WindowStyle = WindowStyle.None,
                ResizeMode = ResizeMode.NoResize,
                Topmost = true,
                ShowInTaskbar = false,
                Background = Brushes.Black,
                Opacity = 0.95,
                Width = SystemParameters.PrimaryScreenWidth,
                Height = SystemParameters.PrimaryScreenHeight,
                Left = 0,
                Top = 0
            };

            // Hide from Alt‑Tab (makes it a tool window)
            var handle = new WindowInteropHelper(_lockWindow).Handle;
            var exStyle = (long)GetWindowLongPtr(handle, GWL_EXSTYLE);
            SetWindowLongPtr(handle, GWL_EXSTYLE, new IntPtr(exStyle | WS_EX_TOOLWINDOW));
        }

        // ---- Win32 helpers to set WS_EX_TOOLWINDOW ----
        private const int GWL_EXSTYLE = -20;
        private const int WS_EX_TOOLWINDOW = 0x00000080;

        [DllImport("user32.dll")]
        private static extern IntPtr SetWindowLongPtr(IntPtr hWnd, int nIndex, IntPtr dwNewLong);
        [DllImport("user32.dll")]
        private static extern IntPtr GetWindowLongPtr(IntPtr hWnd, int nIndex);
    }
}
