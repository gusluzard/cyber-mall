using System;
using System.IO;
using System.Threading;

namespace CyberFlowAgent
{
    internal static class Logger
    {
        private static readonly object _lock = new object();
        private static readonly string _logPath;

        static Logger()
        {
            try
            {
                var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CyberFlowAgent");
                Directory.CreateDirectory(dir);
                _logPath = Path.Combine(dir, "agent.log");
            }
            catch
            {
                _logPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "agent.log");
            }
        }

        public static void LogInfo(string message)
        {
            Write("INFO", message, null);
        }

        public static void LogError(string message, Exception? ex = null)
        {
            Write("ERROR", message, ex);
        }

        private static void Write(string level, string message, Exception? ex)
        {
            try
            {
                var line = $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} [{level}] {message}";
                if (ex != null)
                {
                    line += " -> " + ex.GetType().FullName + ": " + ex.Message + "\n" + ex.StackTrace;
                }
                lock (_lock)
                {
                    File.AppendAllText(_logPath, line + Environment.NewLine);
                }
            }
            catch
            {
                // never throw from logger
            }
        }
    }
}
