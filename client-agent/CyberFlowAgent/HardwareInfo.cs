using System.Management;
using System.Security.Principal;

namespace CyberFlowAgent;

public sealed class HardwareInfo
{
    public string Hostname { get; init; } = Environment.MachineName;
    public string WindowsUser { get; init; } = GetWindowsUser();
    public string Processor { get; init; } = "";
    public string Graphics { get; init; } = "";
    public string Memory { get; init; } = "";
    public string Specs { get; init; } = "Sin datos de hardware";

    public static HardwareInfo Collect()
    {
        var processor = QueryFirst("Win32_Processor", "Name");
        var graphics = QueryAll("Win32_VideoController", "Name")
            .Where(name => !name.Contains("Microsoft Basic", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(2)
            .ToArray();
        var memoryBytes = QueryFirst("Win32_ComputerSystem", "TotalPhysicalMemory");
        var memory = long.TryParse(memoryBytes, out var bytes) && bytes > 0
            ? $"{Math.Round(bytes / 1024d / 1024d / 1024d)} GB RAM"
            : "";
        var graphicsText = string.Join(" + ", graphics);
        var specs = string.Join(" / ", new[] { processor, memory, graphicsText }.Where(value => !string.IsNullOrWhiteSpace(value)));

        return new HardwareInfo
        {
            Hostname = Environment.MachineName,
            WindowsUser = GetWindowsUser(),
            Processor = processor,
            Graphics = graphicsText,
            Memory = memory,
            Specs = string.IsNullOrWhiteSpace(specs) ? "Hardware no disponible" : specs
        };
    }

    private static string GetWindowsUser()
    {
        try { return WindowsIdentity.GetCurrent().Name; }
        catch { return Environment.UserName; }
    }

    private static string QueryFirst(string className, string property) =>
        QueryAll(className, property).FirstOrDefault() ?? "";

    private static IReadOnlyList<string> QueryAll(string className, string property)
    {
        var values = new List<string>();
        try
        {
            using var searcher = new ManagementObjectSearcher($"SELECT {property} FROM {className}");
            using var results = searcher.Get();
            foreach (ManagementObject item in results)
            {
                using (item)
                {
                    var value = item[property]?.ToString()?.Trim();
                    if (!string.IsNullOrWhiteSpace(value)) values.Add(value);
                }
            }
        }
        catch (Exception ex)
        {
            Logger.LogError($"No se pudo consultar {property} de {className}", ex);
        }
        return values;
    }
}
