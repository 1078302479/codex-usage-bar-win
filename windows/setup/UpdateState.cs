using System;
using System.IO;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

// One check for the tray, the sidebar and preferences. Cached notices never authorize an install.
internal sealed class UpdateState
{
    private static readonly string DirectoryPath = Path.Combine(Application.StartupPath, ".local");
    private static readonly string Cache = Path.Combine(DirectoryPath, "update-notice.json");
    internal static readonly string Request = Path.Combine(DirectoryPath, "show-update");
    private static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
    internal static event Action Changed;
    internal static bool Checking, Fresh;
    internal static string Status;
    internal static UpdateState Current = Load();

    public string installed { get; set; }
    public bool previews { get; set; }
    public long checkedAt { get; set; }
    public CodexUsageBar.Update update { get; set; }

    internal string LastCheck
    {
        get { return checkedAt == 0 ? "尚未成功检查" : "上次成功检查 " + new DateTime(checkedAt, DateTimeKind.Utc).ToLocalTime().ToString("g"); }
    }

    private static UpdateState Load()
    {
        try
        {
            if (File.Exists(Cache))
            {
                var value = Json.Deserialize<UpdateState>(File.ReadAllText(Cache));
                if (value != null && value.installed == CodexUsageBar.InstalledVersion()
                    && value.previews == CodexUsageBar.ReadPreferences().includePreviews
                    && value.checkedAt > 0 && value.checkedAt <= DateTime.UtcNow.Ticks) return value;
            }
        }
        catch (Exception) { }
        return new UpdateState();
    }

    internal static async Task ChangeChannel()
    {
        while (Checking) await Task.Delay(100);
        Current = new UpdateState();
        Status = null;
        Fresh = false;
        if (File.Exists(Cache)) File.Delete(Cache);
        Notify();
        await Check(false);
    }

    internal static async Task Check(bool manual)
    {
        if (Checking) return;
        try
        {
            var prefs = CodexUsageBar.ReadPreferences();
            string installed = CodexUsageBar.InstalledVersion();
            if (!manual && (!prefs.autoCheckUpdates || (Current.previews == prefs.includePreviews
                && Current.installed == installed && DateTime.UtcNow.Ticks - Current.checkedAt < TimeSpan.TicksPerDay))) return;
            Checking = true;
            Status = "正在检查更新…";
            Notify();
            var update = await Task.Run(() => CodexUsageBar.WithUpdateLock(() => CodexUsageBar.FindUpdate(installed, prefs.includePreviews)));
            Current = new UpdateState { installed = installed, previews = prefs.includePreviews,
                checkedAt = DateTime.UtcNow.Ticks, update = update };
            Fresh = true;
            Status = null;
            string temp = Cache + ".tmp";
            File.WriteAllText(temp, Json.Serialize(Current));
            if (File.Exists(Cache)) File.Replace(temp, Cache, null);
            else File.Move(temp, Cache);
        }
        catch (Exception error) { Status = "检查更新失败，可重试或前往发布页。 " + error.Message; }
        finally
        {
            bool changed = Checking || Status != null;
            Checking = false;
            if (changed) Notify();
        }
    }

    internal static void Notify()
    {
        var handler = Changed;
        if (handler != null) handler();
    }
}
