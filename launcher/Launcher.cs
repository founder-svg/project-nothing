using System;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Threading;
using System.Windows.Forms;

class Launcher {
  private const int PORT = 4173;
  private const string HOST = "127.0.0.1";

  static bool IsPortOpen(string host, int port, int timeoutMs = 300) {
    try {
      using (var client = new TcpClient()) {
        var result = client.BeginConnect(host, port, null, null);
        bool connected = result.AsyncWaitHandle.WaitOne(TimeSpan.FromMilliseconds(timeoutMs));
        if (!connected) return false;
        client.EndConnect(result);
        return true;
      }
    } catch {
      return false;
    }
  }

  static string FindNodeExe() {
    string[] candidates = new string[] {
      "node",
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "nodejs\\node.exe"),
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "nodejs\\node.exe")
    };
    foreach (string candidate in candidates) {
      try {
        if (candidate != "node" && !File.Exists(candidate)) continue;
        var psi = new ProcessStartInfo(candidate, "--version") {
          UseShellExecute = false,
          CreateNoWindow = true,
          RedirectStandardOutput = true,
          RedirectStandardError = true
        };
        using (var p = Process.Start(psi)) {
          if (p != null && p.WaitForExit(3000) && p.ExitCode == 0) {
            return candidate;
          }
        }
      } catch {
        // Try next candidate
      }
    }
    return null;
  }

  static bool EnsureLocalServerRunning(string baseDir) {
    if (IsPortOpen(HOST, PORT, 300)) {
      return true; // Reuse already-running server cleanly
    }

    string serverScript = Path.Combine(baseDir, "game-3d", "tools", "serve.js");
    if (!File.Exists(serverScript)) {
      MessageBox.Show(
        "Could not find local server script:\n" + serverScript + "\n\nPlease make sure the complete game-3d folder is next to GandhidhamMetro3D.exe.",
        "Gandhidham Metro 3D — Missing Server",
        MessageBoxButtons.OK,
        MessageBoxIcon.Error
      );
      return false;
    }

    string nodeExe = FindNodeExe();
    if (nodeExe == null) {
      MessageBox.Show(
        "Node.js is required to serve Gandhidham Metro 3D's ES modules over http://127.0.0.1:" + PORT + ".\n\n" +
        "Please install Node.js LTS from https://nodejs.org/ and run GandhidhamMetro3D.exe again.\n\n" +
        "(Alternatively, run 'Play Gandhidham Metro 3D.bat' after installing Node.js.)",
        "Gandhidham Metro 3D — Node.js Not Found",
        MessageBoxButtons.OK,
        MessageBoxIcon.Error
      );
      return false;
    }

    try {
      var serverPsi = new ProcessStartInfo {
        FileName = nodeExe,
        Arguments = "\"" + serverScript + "\" " + PORT,
        WorkingDirectory = baseDir,
        UseShellExecute = false,
        CreateNoWindow = true,
        WindowStyle = ProcessWindowStyle.Hidden
      };
      Process.Start(serverPsi);
    } catch (Exception ex) {
      MessageBox.Show(
        "Failed to start local HTTP server with Node.js:\n\n" + ex.Message,
        "Gandhidham Metro 3D — Server Start Error",
        MessageBoxButtons.OK,
        MessageBoxIcon.Error
      );
      return false;
    }

    // Wait up to 8 seconds for http://127.0.0.1:4173 to accept connections
    for (int i = 0; i < 40; i++) {
      if (IsPortOpen(HOST, PORT, 200)) {
        return true;
      }
      Thread.Sleep(200);
    }

    MessageBox.Show(
      "Timed out waiting for the local HTTP server on http://" + HOST + ":" + PORT + ".\n\n" +
      "Try running 'Play Gandhidham Metro 3D.bat' to view server console output.",
      "Gandhidham Metro 3D — Server Timeout",
      MessageBoxButtons.OK,
      MessageBoxIcon.Error
    );
    return false;
  }

  static string FindBrowserExe() {
    string[] candidates = new string[] {
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe"),
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe"),
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google\\Chrome\\Application\\chrome.exe"),
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google\\Chrome\\Application\\chrome.exe")
    };
    foreach (string path in candidates) {
      if (File.Exists(path)) return path;
    }
    return null;
  }

  [STAThread]
  static void Main() {
    try {
      string baseDir = AppDomain.CurrentDomain.BaseDirectory;
      string gameHtml = Path.Combine(baseDir, "game-3d", "index.html");
      if (!File.Exists(gameHtml)) {
        MessageBox.Show(
          "Could not find game-3d\\index.html next to the launcher.\n\nLooked in:\n" + baseDir,
          "Gandhidham Metro 3D",
          MessageBoxButtons.OK,
          MessageBoxIcon.Error
        );
        return;
      }

      // Always serve over HTTP so native ES modules (<script type="module">) work without file:// CORS errors
      if (!EnsureLocalServerRunning(baseDir)) {
        return;
      }

      string url = "http://" + HOST + ":" + PORT + "/game-3d/index.html";
      string browser = FindBrowserExe();
      if (browser != null) {
        string profileDir = Path.Combine(Path.GetTempPath(), "gandhidham-metro-profile");
        var psi = new ProcessStartInfo {
          FileName = browser,
          Arguments = "--app=\"" + url + "\" --user-data-dir=\"" + profileDir + "\"",
          UseShellExecute = false
        };
        Process.Start(psi);
      } else {
        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
      }
    } catch (Exception ex) {
      MessageBox.Show(ex.ToString(), "Gandhidham Metro 3D Launcher Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }
  }
}
