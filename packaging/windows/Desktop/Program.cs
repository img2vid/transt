// Trans-T, GPL-3.0-or-later. Native desktop host; only packaged local HTML is trusted.
using System.Diagnostics;
using System.Reflection;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using UglyToad.PdfPig;
using UglyToad.PdfPig.DocumentLayoutAnalysis.TextExtractor;

internal static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        bool test = args.Contains("--self-test");
        string home = test ? Path.Combine(Path.GetTempPath(), "Trans-T-test-" + Guid.NewGuid().ToString("N"))
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Trans-T");
        using var mutex = new Mutex(true, test ? "Local\\TransT-test-" + Guid.NewGuid() : "Local\\TransT-SQLite", out bool first);
        if (!first) { MessageBox.Show("Trans-T is already open."); return 0; }
        try
        {
            using var form = new ReaderWindow(home, test);
            Application.Run(form);
            return form.ExitCode;
        }
        catch (Exception e)
        {
            if (!test) MessageBox.Show(e.ToString(), "Trans-T", MessageBoxButtons.OK, MessageBoxIcon.Error);
            else Console.Error.WriteLine(e);
            return 1;
        }
        finally
        {
            if (test) try { Directory.Delete(home, true); } catch { }
        }
    }
}

internal sealed class StudyStore : IDisposable
{
    readonly SqliteConnection db;
    readonly string folder;
    public StudyStore(string folder)
    {
        this.folder = folder;
        Directory.CreateDirectory(folder);
        db = new SqliteConnection(new SqliteConnectionStringBuilder {
            DataSource = Path.Combine(folder, "study.sqlite3"), Pooling = false
        }.ToString());
        db.Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = "PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS records (store TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY(store,key)) WITHOUT ROWID;";
        cmd.ExecuteNonQuery();
    }
    static string Key(JsonElement x) => x.ValueKind == JsonValueKind.String ? "s:" + x.GetString() : "j:" + x.GetRawText();
    static object? DecodeKey(string x) => x.StartsWith("s:") ? x[2..] : JsonSerializer.Deserialize<JsonElement>(x[2..]);
    static JsonElement Value(string x) => JsonSerializer.Deserialize<JsonElement>(x);
    static string Store(JsonElement m)
    {
        string s = m.GetProperty("store").GetString()!;
        if (s != "state" && s != "dict") throw new InvalidOperationException("Invalid data store.");
        return s;
    }
    public object Batch(JsonElement m)
    {
        string store = Store(m);
        bool write = m.GetProperty("mode").GetString() == "readwrite";
        var results = new List<object>();
        using var tx = db.BeginTransaction();
        foreach (var op in m.GetProperty("ops").EnumerateArray())
        {
            using var cmd = db.CreateCommand();
            cmd.Transaction = tx;
            cmd.Parameters.AddWithValue("$s", store);
            string action = op.GetProperty("op").GetString()!;
            if (action == "getAll")
            {
                cmd.CommandText = "SELECT value FROM records WHERE store=$s ORDER BY key";
                using var reader = cmd.ExecuteReader();
                var values = new List<JsonElement>();
                while (reader.Read()) values.Add(Value(reader.GetString(0)));
                results.Add(new { found = true, value = values }); continue;
            }
            var key = op.GetProperty("key");
            if (action == "delete" && key.ValueKind == JsonValueKind.Object)
            {
                if (!write) throw new InvalidOperationException("Read-only transaction.");
                cmd.CommandText = "DELETE FROM records WHERE store=$s AND key >= $lo AND key <= $hi";
                cmd.Parameters.AddWithValue("$lo", Key(key.GetProperty("lower")));
                cmd.Parameters.AddWithValue("$hi", Key(key.GetProperty("upper")));
                cmd.ExecuteNonQuery(); results.Add(new { found = false }); continue;
            }
            cmd.Parameters.AddWithValue("$k", Key(key));
            if (action == "get")
            {
                cmd.CommandText = "SELECT value FROM records WHERE store=$s AND key=$k";
                var value = cmd.ExecuteScalar() as string;
                results.Add(value is null ? (object)new { found = false } : new { found = true, value = Value(value) });
            }
            else
            {
                if (!write) throw new InvalidOperationException("Read-only transaction.");
                if (action == "put")
                {
                    cmd.CommandText = "INSERT INTO records(store,key,value) VALUES($s,$k,$v) ON CONFLICT(store,key) DO UPDATE SET value=excluded.value";
                    cmd.Parameters.AddWithValue("$v", op.GetProperty("value").GetRawText());
                }
                else if (action == "delete") cmd.CommandText = "DELETE FROM records WHERE store=$s AND key=$k";
                else throw new InvalidOperationException("Invalid database operation.");
                cmd.ExecuteNonQuery(); results.Add(new { found = false });
            }
        }
        tx.Commit();
        return results;
    }
    public object Cursor(JsonElement m)
    {
        string store = Store(m);
        using var cmd = db.CreateCommand();
        cmd.Parameters.AddWithValue("$s", store);
        var after = m.GetProperty("after");
        cmd.CommandText = "SELECT key,value FROM records WHERE store=$s" +
            (after.ValueKind == JsonValueKind.Null ? "" : " AND key>$a") + " ORDER BY key LIMIT 500";
        if (after.ValueKind != JsonValueKind.Null) cmd.Parameters.AddWithValue("$a", Key(after));
        using var reader = cmd.ExecuteReader();
        var rows = new List<object>();
        while (reader.Read()) rows.Add(new { key = DecodeKey(reader.GetString(0)), value = Value(reader.GetString(1)) });
        return rows;
    }
    public void Backup(bool force)
    {
        string dir = Path.Combine(folder, "Backups"); Directory.CreateDirectory(dir);
        var name = DateTime.Now.ToString(force ? "yyyy-MM-dd-HHmmss-fff" : "yyyy-MM-dd") + ".sqlite3";
        string dest = Path.Combine(dir, name);
        if (File.Exists(dest)) return;
        string tmp = dest + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            using (var copy = new SqliteConnection(new SqliteConnectionStringBuilder { DataSource = tmp, Pooling = false }.ToString()))
            { copy.Open(); db.BackupDatabase(copy); }
            File.Move(tmp, dest);
            foreach (var old in new DirectoryInfo(dir).GetFiles("*.sqlite3").OrderByDescending(f => f.LastWriteTimeUtc).Skip(7)) old.Delete();
        }
        finally { if (File.Exists(tmp)) File.Delete(tmp); }
    }
    public void Dispose() => db.Dispose();
}

internal sealed class ReaderWindow : Form
{
    const string Origin = "https://transt.local/Trans-T.html";
    readonly WebView2 web = new() { Dock = DockStyle.Fill };
    readonly string home, data, assets;
    readonly bool test;
    readonly StudyStore store;
    readonly System.Windows.Forms.Timer timer = new() { Interval = 60000 };
    public int ExitCode { get; private set; } = 1;
    public ReaderWindow(string home, bool test)
    {
        this.home = home; this.test = test;
        data = Path.Combine(home, "Data"); assets = Path.Combine(home, "DesktopAssets");
        Directory.CreateDirectory(assets);
        bool existing = File.Exists(Path.Combine(data,"study.sqlite3"));
        store = new StudyStore(data);
        if(existing) store.Backup(false);
        Text = "Trans-T — Reading room"; Width = 1280; Height = 850;
        using (var iconStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Trans-T.ico")!)
        using (var icon = new Icon(iconStream)) Icon = (Icon)icon.Clone();
        MinimumSize = new Size(700, 500);
        Controls.Add(web);
        Shown += async (_, _) => await StartAsync();
        timer.Tick += (_, _) => { try { store.Backup(false); } catch (Exception e) { timer.Stop(); MessageBox.Show("Automatic backup failed: " + e.Message); } };
        if (!test) timer.Start();
        FormClosed += (_, _) => {
            timer.Dispose();
            if (!test) try { store.Backup(false); } catch (Exception e) { MessageBox.Show("Backup failed: " + e.Message); }
            web.Dispose(); store.Dispose();
        };
    }
    async Task StartAsync()
    {
        try
        {
            string path = Path.Combine(assets, "Trans-T.html");
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Trans-T.html")!)
            using (var file = File.Create(path)) stream.CopyTo(file);
            Directory.CreateDirectory(Path.Combine(assets,"branding"));
            using (var logo = Assembly.GetExecutingAssembly().GetManifestResourceStream("logo.jpg")!)
            using (var target = File.Create(Path.Combine(assets,"branding","logo.jpg"))) logo.CopyTo(target);
            foreach (string name in new[] { "ISO-CODES-NOTICE.txt", "LGPL-2.1.txt", "GPL.txt", "ThirdPartyNotices.txt" })
            {
                using var source = Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
                if (source == null) continue;
                using var target = File.Create(Path.Combine(assets, name)); source.CopyTo(target);
            }
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(home, "WebViewProfile"));
            await web.EnsureCoreWebView2Async(env);
            var core = web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("transt.local", assets, CoreWebView2HostResourceAccessKind.DenyCors);
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = true;
            core.NavigationStarting += (_, e) => { if (e.Uri != Origin) e.Cancel = true; };
            core.NewWindowRequested += (_, e) => e.Handled = true;
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (_, e) =>
            {
                if (!e.Request.Uri.StartsWith("https://transt.local/", StringComparison.Ordinal)
                    && !e.Request.Uri.StartsWith("blob:", StringComparison.Ordinal)
                    && !e.Request.Uri.StartsWith("data:", StringComparison.Ordinal))
                    e.Response = env.CreateWebResourceResponse(null, 403, "Offline application", "");
            };
            core.WebMessageReceived += OnMessage;
            if (test)
            {
                core.NavigationCompleted += async (_, e) =>
                {
                    if (!e.IsSuccess) { Close(); return; }
                    await core.ExecuteScriptAsync(@"(async()=>{
                      try {
                        await transaction('state','readwrite',s=>s.put({m:'日本語'},['ja|en','words','sample']));
                        let r=await transaction('state','readonly',s=>s.get(['ja|en','words','sample']));
                        if(r.m!=='日本語')throw Error('SQLite round trip failed');
                        await transaction('dict','readwrite',s=>s.put('book','fr|en|livre'));
                        let v=await transaction('dict','readonly',s=>s.get('fr|en|livre'));
                        if(v!=='book')throw Error('Glossary round trip failed');
                        let rows=[];await transaction('dict','readonly',s=>{let c=s.openCursor();c.onsuccess=()=>{if(c.result){rows.push(c.result.key);c.result.continue()}}});
                        if(!rows.includes('fr|en|livre'))throw Error('SQLite cursor failed');
                        await nativeCall('backup');
                        await nativeCall('testDone',{ok:true});
                      }catch(e){await nativeCall('testDone',{ok:false,error:e.message})}
                    })()");
                };
                var timeout = new System.Windows.Forms.Timer { Interval = 90000 };
                timeout.Tick += (_, _) => { timeout.Stop(); timeout.Dispose(); Close(); };
                timeout.Start();
            }
            else ExitCode = 0;
            core.Navigate(Origin);
        }
        catch (Exception e)
        {
            if (!test) MessageBox.Show("Trans-T could not start. Install Microsoft Edge WebView2 Runtime if missing.\n\n" + e.Message, "Trans-T");
            else Console.Error.WriteLine(e);
            Close();
        }
    }
    async void OnMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Origin) return;
        int id = 0;
        try
        {
            using var parsed = JsonDocument.Parse(e.WebMessageAsJson);
            var m = parsed.RootElement;
            id = m.GetProperty("id").GetInt32();
            object? result = null;
            switch (m.GetProperty("action").GetString())
            {
                case "batch": result = store.Batch(m); break;
                case "cursor": result = store.Cursor(m); break;
                case "backup": store.Backup(true); break;
                case "folder": Process.Start(new ProcessStartInfo(data) { UseShellExecute = true }); break;
                case "legacy":
                    using (var dialog = new OpenFileDialog { Title = "Choose the original Trans-T.html file used in your old browser", Filter = "Trans-T reader|Trans-T.html",
                        InitialDirectory = Directory.Exists(Path.Combine(home,"Reader")) ? Path.Combine(home,"Reader") : AppContext.BaseDirectory })
                        if (dialog.ShowDialog(this) == DialogResult.OK) Process.Start(new ProcessStartInfo(dialog.FileName) { UseShellExecute = true });
                    break;
                case "pdf":
                    var bytes = Convert.FromBase64String(m.GetProperty("data").GetString()!);
                    if (bytes.Length > 100 * 1024 * 1024) throw new InvalidOperationException("PDF too large.");
                    result = await Task.Run(() => {
                        using var pdf = PdfDocument.Open(bytes);
                        return string.Join("\n\n", pdf.GetPages().Select(p => ContentOrderTextExtractor.GetText(p)));
                    });
                    break;
                case "testDone":
                    if (!test) throw new InvalidOperationException("Not in test mode.");
                    ExitCode = m.GetProperty("ok").GetBoolean() ? 0 : 1;
                    if (ExitCode != 0) Console.Error.WriteLine(m.GetProperty("error").GetString());
                    BeginInvoke(new Action(Close)); return;
                default: throw new InvalidOperationException("Unknown desktop request.");
            }
            if (!IsDisposed) web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new { id, result }));
        }
        catch (Exception ex)
        {
            if (!IsDisposed) web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new { id, error = ex.Message }));
        }
    }
}
