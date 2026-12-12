using System.Windows;
using MessageBox = System.Windows.MessageBox;

namespace CyberFlowAgent
{
    public partial class ExitConfirmationWindow : Window
    {
        private const string AllowedUser = "admin";
        private const string AllowedPassword = "password";

        public ExitConfirmationWindow()
        {
            InitializeComponent();
        }

        private void OnCancelClick(object sender, RoutedEventArgs e)
        {
            DialogResult = false;
            Close();
        }

        private void OnOkClick(object sender, RoutedEventArgs e)
        {
            var user = UsernameBox.Text ?? string.Empty;
            var pass = PasswordBox.Password ?? string.Empty;

            if (user == AllowedUser && pass == AllowedPassword)
            {
                DialogResult = true;
                Close();
            }
            else
            {
                MessageBox.Show(this, "Credenciales incorrectas", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }
    }
}
