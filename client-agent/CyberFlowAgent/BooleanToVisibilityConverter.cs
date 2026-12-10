using System;
using System.Globalization;
using System.Windows;
using System.Windows.Data;

namespace CyberFlowAgent
{
    public class BooleanToVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            bool invert = false;
            if (parameter != null)
            {
                var ps = parameter.ToString();
                if (!string.IsNullOrEmpty(ps) && (ps.Equals("Inverse", StringComparison.OrdinalIgnoreCase) || ps.Equals("Invert", StringComparison.OrdinalIgnoreCase)))
                    invert = true;
            }

            if (value is bool b)
            {
                var result = b ? Visibility.Visible : Visibility.Collapsed;
                if (invert)
                    result = (result == Visibility.Visible) ? Visibility.Collapsed : Visibility.Visible;
                return result;
            }
            return invert ? Visibility.Visible : Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is Visibility v)
                return v == Visibility.Visible;
            return false;
        }
    }
}
