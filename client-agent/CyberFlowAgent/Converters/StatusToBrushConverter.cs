using System;
using System.Globalization;
using System.Windows.Data;
using System.Windows.Media;
using Color = System.Windows.Media.Color;
using ColorConverter = System.Windows.Media.ColorConverter;

namespace CyberFlowAgent.Converters
{
    public class StatusToBrushConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var s = value as string;
            if (string.Equals(s, "Conectado", StringComparison.OrdinalIgnoreCase))
                return new SolidColorBrush((Color)ColorConverter.ConvertFromString("#10B981"));
            return new SolidColorBrush((Color)ColorConverter.ConvertFromString("#EF4444"));
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            throw new NotImplementedException();
        }
    }
}
