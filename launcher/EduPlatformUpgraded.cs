using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace EduPlatformUpgraded
{
    static class Program
    {
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".webmanifest", "application/manifest+json; charset=utf-8" },
            { ".svg", "image/svg+xml" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".webp", "image/webp" },
            { ".ico", "image/x-icon" }
        };

        private static volatile bool running = true;
        private static TcpListener listener;
        private static string webRoot;
        private static string serverUrl;

        [STAThread]
        static int Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            webRoot = ResolveWebRoot(ParseRootArg(args));
            if (string.IsNullOrEmpty(webRoot) || !File.Exists(Path.Combine(webRoot, "index.html")))
            {
                MessageBox.Show(
                    "Could not locate www/index.html.\nPlace EduPlatformUpgraded.exe inside the curiouslab-upgraded folder (or pass --root <path>).",
                    "المنصة التعليمية المطوّرة",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return 1;
            }
            webRoot = Path.GetFullPath(webRoot).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);

            int port;
            try
            {
                listener = new TcpListener(IPAddress.Loopback, 0);
                listener.Start(32);
                port = ((IPEndPoint)listener.LocalEndpoint).Port;
                serverUrl = "http://127.0.0.1:" + port + "/";
            }
            catch (Exception ex)
            {
                MessageBox.Show("Failed to start local server:\n" + ex.Message, "المنصة التعليمية المطوّرة", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Thread t = new Thread(AcceptLoop);
            t.IsBackground = true;
            t.Start();

            if (HasFlag(args, "--self-test"))
            {
                int rc = RunSelfTest();
                StopServer();
                return rc;
            }

            NotifyIcon tray = new NotifyIcon();
            tray.Icon = SystemIcons.Application;
            tray.Text = "المنصة التعليمية المطوّرة (" + serverUrl + ")";
            ContextMenuStrip menu = new ContextMenuStrip();
            menu.Items.Add("Open App Window", null, (s, e) => OpenAppWindow());
            menu.Items.Add("Open in Default Browser", null, (s, e) => { try { Process.Start(serverUrl); } catch { } });
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("Exit", null, (s, e) => { StopServer(); tray.Visible = false; Application.Exit(); });
            tray.ContextMenuStrip = menu;
            tray.DoubleClick += (s, e) => OpenAppWindow();
            tray.Visible = true;

            OpenAppWindow();
            Application.Run();
            StopServer();
            tray.Visible = false;
            return 0;
        }

        private static string ParseRootArg(string[] args)
        {
            for (int i = 0; i < args.Length - 1; i++)
                if (string.Equals(args[i], "--root", StringComparison.OrdinalIgnoreCase)) return args[i + 1];
            return null;
        }

        private static bool HasFlag(string[] args, string flag)
        {
            foreach (string a in args)
                if (string.Equals(a, flag, StringComparison.OrdinalIgnoreCase)) return true;
            return false;
        }

        private static string ResolveWebRoot(string requested)
        {
            if (!string.IsNullOrEmpty(requested) && Directory.Exists(requested)) return requested;
            string dir = AppDomain.CurrentDomain.BaseDirectory;
            for (int i = 0; i < 4 && !string.IsNullOrEmpty(dir); i++)
            {
                string[] candidates = { Path.Combine(dir, "www"), dir };
                foreach (string c in candidates)
                    if (File.Exists(Path.Combine(c, "index.html"))) return c;
                DirectoryInfo parent = Directory.GetParent(dir.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar));
                dir = parent != null ? parent.FullName : null;
            }
            return null;
        }

        private static int RunSelfTest()
        {
            try
            {
                using (WebClient wc = new WebClient())
                {
                    wc.Encoding = Encoding.UTF8;
                    string[] paths = { "", "styles.css", "data.js", "sims.js", "app.js", "manifest.webmanifest" };
                    foreach (string p in paths)
                    {
                        string content = wc.DownloadString(serverUrl + p);
                        if (string.IsNullOrEmpty(content)) return 2;
                    }
                    return 0;
                }
            }
            catch { return 3; }
        }

        private static void OpenAppWindow()
        {
            string[] candidates =
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft", "Edge", "Application", "msedge.exe")
            };
            foreach (string edge in candidates)
            {
                if (File.Exists(edge))
                {
                    try
                    {
                        string profile = Path.Combine(Path.GetTempPath(), "EduPlatformUpgradedEdge");
                        ProcessStartInfo psi = new ProcessStartInfo(edge, "--app=" + serverUrl + " --user-data-dir=\"" + profile + "\"");
                        psi.UseShellExecute = false;
                        Process.Start(psi);
                        return;
                    }
                    catch { }
                }
            }
            try { Process.Start(serverUrl); } catch { }
        }

        private static void StopServer()
        {
            running = false;
            try { if (listener != null) listener.Stop(); } catch { }
        }

        private static void AcceptLoop()
        {
            while (running)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(s => HandleClient((TcpClient)s), client);
                }
                catch { if (!running) break; }
            }
        }

        private static void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 10000;
                    client.SendTimeout = 15000;
                    using (NetworkStream stream = client.GetStream())
                    using (StreamReader reader = new StreamReader(stream, Encoding.ASCII, false, 4096, true))
                    {
                        string req = reader.ReadLine();
                        if (string.IsNullOrEmpty(req)) return;
                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine())) { }
                        string[] parts = req.Split(' ');
                        if (parts.Length < 2) return;
                        string raw = parts[1].Split('?')[0].Split('#')[0];
                        string decoded = Uri.UnescapeDataString(raw);
                        if (decoded.Contains("\0") || decoded.Contains("\\")) return;
                        string rel = decoded.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                        if (string.IsNullOrEmpty(rel)) rel = "index.html";
                        string candidate = Path.GetFullPath(Path.Combine(webRoot, rel));
                        if (!candidate.Equals(webRoot, StringComparison.OrdinalIgnoreCase) &&
                            !candidate.StartsWith(webRoot + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                        {
                            Send(stream, 403, "Forbidden", "text/plain", Encoding.UTF8.GetBytes("Forbidden"));
                            return;
                        }
                        if (!File.Exists(candidate) && string.IsNullOrEmpty(Path.GetExtension(rel)))
                            candidate = Path.Combine(webRoot, "index.html");
                        if (!File.Exists(candidate))
                        {
                            Send(stream, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("Not Found"));
                            return;
                        }
                        string mime;
                        if (!MimeTypes.TryGetValue(Path.GetExtension(candidate), out mime)) mime = "application/octet-stream";
                        byte[] bytes = File.ReadAllBytes(candidate);
                        Send(stream, 200, "OK", mime, bytes);
                    }
                }
                catch { }
            }
        }

        private static void Send(NetworkStream stream, int code, string reason, string mime, byte[] body)
        {
            string h = "HTTP/1.1 " + code + " " + reason + "\r\nContent-Type: " + mime + "\r\nContent-Length: " + body.Length + "\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
            byte[] hb = Encoding.ASCII.GetBytes(h);
            stream.Write(hb, 0, hb.Length);
            if (body.Length > 0) stream.Write(body, 0, body.Length);
            stream.Flush();
        }
    }
}
