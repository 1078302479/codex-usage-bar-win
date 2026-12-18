using System;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;

internal static class SettingsCheck
{
    [STAThread]
    static int Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using (var form = new UsageBarSettings())
        {
            int result = 1;
            form.Shown += async (sender, args) =>
            {
                try
                {
                    for (int i = 0; i < 120; i++)
                    {
                        await System.Threading.Tasks.Task.Delay(300);
                        var view = form.Controls.OfType<WebView2>().FirstOrDefault();
                        if (view == null) throw new Exception("Native fallback: " + form.PageFailure);
                        if (!view.Visible || view.CoreWebView2 == null) continue;
                        string loaded = await view.CoreWebView2.ExecuteScriptAsync(
                            "document.body.classList.contains('native') && document.querySelector('footer').innerText.includes('v9.8.7') && document.querySelectorAll('input[role=switch]').length === 7");
                        if (loaded != "true") continue;
                        Console.WriteLine("Settings ready, host preferences received via WebView2 " + view.CoreWebView2.Environment.BrowserVersionString);
                        result = 0;
                        return;
                    }
                    throw new Exception("Settings handshake timed out");
                }
                catch (Exception error) { Console.Error.WriteLine(error); }
                finally { form.Close(); }
            };
            Application.Run(form);
            return result;
        }
    }
}
