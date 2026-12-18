using System;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed partial class UsageBarSettings
{
    internal string PageFailure { get; private set; }

    private async Task OpenSettingsPage(Control body)
    {
        var view = new WebView2 { Dock = DockStyle.Fill, Visible = false };
        var originalPadding = Padding;
        var originalSize = Size;
        var originalScroll = AutoScrollMinSize;
        var switches = new[] { shortQuota, weeklyQuota, resetTimes, resetCards, expandCards, autoCheck, previews };
        string stage = "初始化 WebView2";
        bool ready = false;
        var loaded = new TaskCompletionSource<bool>();
        Action fallback = () =>
        {
            if (IsDisposed || view.IsDisposed) return;
            ready = false;
            view.Dispose();
            Padding = originalPadding;
            AutoScroll = true;
            AutoScrollMinSize = originalScroll;
            Size = originalSize;
            body.Visible = true;
            body.Enabled = true;
            loaded.TrySetResult(false);
            PageFailure = stage;
            saveStatus.Text = "已切换到系统界面。失败环节：" + stage;
        };
        Action<bool> sync = initial =>
        {
            if (!ready || IsDisposed || view.IsDisposed) return;
            var data = new {
                version = installed,
                values = initial ? Array.ConvertAll(switches, item => item.Checked) : null,
                status = saveStatus.Text, update = updateStatus.Text, compatibility = compatibilityStatus.Text,
                canDownload = download.Enabled, canCheck = check.Enabled, canScan = recheckCompatibility.Enabled,
                busy = saving || downloading, release = available, lastCheck = lastCheck.Text,
                progress = percent, cancelable = cancellation != null, prepared = prepared != null,
                showUpdates = showUpdates
            };
            try { view.CoreWebView2.PostWebMessageAsJson(new JavaScriptSerializer().Serialize(data)); showUpdates = false; }
            catch (InvalidOperationException) { fallback(); }
            catch (System.Runtime.InteropServices.COMException) { fallback(); }
        };
        openUpdateTab = () => sync(false);
        try
        {
            body.Enabled = false;
            view.CreationProperties = new CoreWebView2CreationProperties {
                UserDataFolder = Path.Combine(Application.StartupPath, ".local", "settings-webview")
            };
            Controls.Add(view);
            var initialization = view.EnsureCoreWebView2Async();
            if (await Task.WhenAny(initialization, Task.Delay(10000)) != initialization)
            {
                fallback();
                return;
            }
            await initialization;
            if (IsDisposed) return;
            stage = "配置 WebView2";
            var core = view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.NewWindowRequested += (s, e) => e.Handled = true;
            // NavigateToString starts a data: navigation but reports about:blank to the bridge.
            const string page = "https://settings.usagebar.invalid/";
            stage = "加载内嵌页面";
            byte[] html;
            using (var stream = typeof(UsageBarSettings).Assembly.GetManifestResourceStream("Settings.html"))
            using (var buffer = new MemoryStream())
            {
                stream.CopyTo(buffer);
                html = buffer.ToArray();
            }
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s, e) =>
            {
                bool local = e.Request.Uri == page && e.ResourceContext == CoreWebView2WebResourceContext.Document;
                e.Response = local
                    ? core.Environment.CreateWebResourceResponse(new MemoryStream(html, false), 200, "OK",
                        "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store")
                    : core.Environment.CreateWebResourceResponse(null, 403, "Forbidden", "");
            };
            core.NavigationStarting += (s, e) => e.Cancel = ready || e.Uri != page;
            core.ProcessFailed += (s, e) =>
            {
                if (e.ProcessFailedKind != CoreWebView2ProcessFailedKind.BrowserProcessExited &&
                    e.ProcessFailedKind != CoreWebView2ProcessFailedKind.RenderProcessExited) return;
                stage = "WebView2 " + e.ProcessFailedKind;
                BeginInvoke(fallback);
            };
            core.NavigationCompleted += (s, e) =>
            {
                if (ready) return;
                if (e.IsSuccess) { stage = "等待设置页响应"; return; }
                stage = "加载页面 " + e.WebErrorStatus;
                BeginInvoke(fallback);
            };
            core.WebMessageReceived += (s, e) =>
            {
                if (e.Source != page) return;
                string command;
                try { command = e.TryGetWebMessageAsString(); }
                catch (ArgumentException) { return; }
                // Leave the WebView callback before displaying modal Windows dialogs.
                BeginInvoke(new Action(async () =>
                {
                    if (IsDisposed || view.IsDisposed) return;
                    if (!ready && command == "ready")
                    {
                        body.Visible = false;
                        body.Enabled = true;
                        AutoScrollMinSize = Size.Empty;
                        AutoScroll = false;
                        Padding = Padding.Empty;
                        var area = Screen.FromControl(this).WorkingArea;
                        float scale = DeviceDpi / 96f;
                        var target = SizeFromClientSize(new Size((int)(1120 * scale), (int)(760 * scale)));
                        Size = new Size(Math.Min(area.Width, target.Width), Math.Min(area.Height, target.Height));
                        Location = new Point(area.Left + (area.Width - Width) / 2, area.Top + (area.Height - Height) / 2);
                        view.Visible = true;
                        ready = true;
                        sync(true);
                        loaded.TrySetResult(true);
                        return;
                    }
                    if (ready && command == "cancel" && cancellation != null) { cancellation.Cancel(); return; }
                    if (!ready || saving || downloading) return;
                    if (command == "releases") { OpenReleases(); return; }
                    if (command == "scan" && recheckCompatibility.Enabled) await RefreshCompatibility();
                    else if (command == "check" && check.Enabled) await CheckUpdate();
                    else if (command == (prepared == null ? "download" : "install") && download.Enabled) await DownloadUpdate();
                    else if (command == "restart") await Restart();
                    else if (command != null && System.Text.RegularExpressions.Regex.IsMatch(command, @"^save:[01]{7}\z"))
                    {
                        for (int i = 0; i < switches.Length; i++) switches[i].Checked = command[5 + i] == '1';
                        await Save();
                    }
                    sync(false);
                }));
            };
            foreach (var label in new[] { updateStatus, compatibilityStatus, saveStatus })
                label.TextChanged += (s, e) => sync(false);
            foreach (var button in new[] { save, download, check, recheckCompatibility })
                button.EnabledChanged += (s, e) => sync(false);
            core.Navigate(page);
            await Task.WhenAny(loaded.Task, Task.Delay(5000));
            if (!ready) fallback();
        }
        catch (Exception error) { stage += " " + error.GetType().Name + " 0x" + error.HResult.ToString("X8"); fallback(); }
        finally { if (!IsDisposed) body.Enabled = true; }
    }
}
