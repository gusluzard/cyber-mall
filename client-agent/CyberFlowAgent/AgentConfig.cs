using System.Text.Json;
using System.Text.Json.Serialization;
using System.IO;

namespace CyberFlowAgent;

public sealed class AgentConfig
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true
    };

    public string ClientId { get; set; } = string.Empty;
    public string ServerUrl { get; set; } = string.Empty;
    [JsonIgnore]
    public bool NeedsSetup { get; private set; }

    public static string UserConfigPath => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "CyberFlowAgent",
        "client-config.json");

    public static AgentConfig Load()
    {
        var template = Read(Path.Combine(AppContext.BaseDirectory, "client-config.json")) ?? new AgentConfig();
        var saved = Read(UserConfigPath);

        if (saved is null)
        {
            // Never clone the template PC ID to every workstation. Each PC must be assigned its own ID.
            return new AgentConfig { ServerUrl = template.ServerUrl, NeedsSetup = true };
        }

        return new AgentConfig
        {
            ClientId = saved.ClientId,
            ServerUrl = string.IsNullOrWhiteSpace(saved.ServerUrl) ? template.ServerUrl : saved.ServerUrl,
            NeedsSetup = string.IsNullOrWhiteSpace(saved.ServerUrl)
        };
    }

    public bool IsValid(out string error)
    {
        if (string.IsNullOrWhiteSpace(ClientId))
        {
            error = "Escribe el ID del equipo tal como aparece en el administrador.";
            return false;
        }

        if (!Uri.TryCreate(ServerUrl?.Trim(), UriKind.Absolute, out var serverUri) ||
            (serverUri.Scheme != Uri.UriSchemeHttp && serverUri.Scheme != Uri.UriSchemeHttps))
        {
            error = "Escribe una dirección válida del servidor, por ejemplo http://192.168.1.10:5000.";
            return false;
        }

        error = string.Empty;
        return true;
    }

    public void Save()
    {
        var directory = Path.GetDirectoryName(UserConfigPath)!;
        Directory.CreateDirectory(directory);
        File.WriteAllText(UserConfigPath, JsonSerializer.Serialize(this, JsonOptions));
        NeedsSetup = false;
    }

    private static AgentConfig? Read(string path)
    {
        try
        {
            if (!File.Exists(path)) return null;
            return JsonSerializer.Deserialize<AgentConfig>(File.ReadAllText(path), JsonOptions);
        }
        catch (Exception ex)
        {
            Logger.LogError($"No se pudo leer la configuración en {path}", ex);
            return null;
        }
    }
}
