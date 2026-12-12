using System.Windows;
using MessageBox = System.Windows.MessageBox;

namespace CyberFlowAgent;

public partial class SetupDialog : Window
{
    public AgentConfig? SavedConfig { get; private set; }

    public SetupDialog(AgentConfig config)
    {
        InitializeComponent();
        ServerUrlBox.Text = config.ServerUrl;
        PcIdBox.Text = config.ClientId;
    }

    private void OnCancelClick(object sender, RoutedEventArgs e)
    {
        DialogResult = false;
    }

    private void OnOkClick(object sender, RoutedEventArgs e)
    {
        var config = new AgentConfig
        {
            ServerUrl = ServerUrlBox.Text.Trim().TrimEnd('/'),
            ClientId = PcIdBox.Text.Trim()
        };

        if (!config.IsValid(out var error))
        {
            MessageBox.Show(this, error, "Configuración incompleta", MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        try
        {
            config.Save();
            SavedConfig = config;
            DialogResult = true;
        }
        catch (Exception ex)
        {
            Logger.LogError("No se pudo guardar la configuración", ex);
            MessageBox.Show(this, $"No se pudo guardar la configuración.\n{ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
        }
    }
}
