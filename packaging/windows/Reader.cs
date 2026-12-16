// Trans-T Windows reader launcher, GPL-3.0-or-later
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Trans-T")]
[assembly: AssemblyProduct("Trans-T")]
[assembly: AssemblyDescription("Trans-T reading room")]

internal static class Reader
{
    [STAThread]
    private static int Main(string[] args)
    {
        bool test = args.Length == 1 && args[0] == "--self-test";
        try
        {
            string home = AppDomain.CurrentDomain.BaseDirectory;
#if PORTABLE
            // A stable file URL keeps the browser's local workspace across updates.
            home = Path.Combine(Environment.GetFolderPath(
                Environment.SpecialFolder.LocalApplicationData), "Trans-T", "Reader");
            Directory.CreateDirectory(home);
            foreach (string name in Assembly.GetExecutingAssembly().GetManifestResourceNames())
            {
                string path = Path.Combine(home, name);
                string temp = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
                try
                {
                    using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
                    using (var output = new FileStream(temp, FileMode.CreateNew, FileAccess.Write))
                        input.CopyTo(output);
                    if (File.Exists(path)) File.Replace(temp, path, null);
                    else File.Move(temp, path);
                }
                finally { if (File.Exists(temp)) File.Delete(temp); }
            }
#endif
            string reader = Path.Combine(home, "Trans-T.html");
            if (!File.Exists(reader) || !File.ReadAllText(reader).Contains("<title>Trans-T"))
                throw new IOException("Trans-T.html is missing or incomplete. Please reinstall Trans-T.");
            if (!test)
                Process.Start(new ProcessStartInfo(reader) { UseShellExecute = true, WorkingDirectory = home });
            return 0;
        }
        catch (Exception ex)
        {
            if (!test) MessageBox.Show(ex.Message, "Trans-T", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
