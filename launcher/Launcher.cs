using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

class Launcher {
  [STAThread]
  static void Main() {
    try {
      string baseDir = AppDomain.CurrentDomain.BaseDirectory;
      string gamePath = Path.Combine(baseDir, "game-3d", "index.html");
      if (!File.Exists(gamePath)) {
        gamePath = Path.Combine(baseDir, "index.html");
      }
      if (!File.Exists(gamePath)) {
        MessageBox.Show("Could not find game-3d\\index.html next to the launcher.\n\nLooked in:\n" + baseDir, "Gandhidham Metro 3D", MessageBoxButtons.OK, MessageBoxIcon.Error);
        return;
      }
      string url = new Uri(gamePath).AbsoluteUri;
      string edge = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe");
      if (!File.Exists(edge)) edge = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe");
      string chrome = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google\\Chrome\\Application\\chrome.exe");
      if (!File.Exists(chrome)) chrome = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google\\Chrome\\Application\\chrome.exe");
      string browser = File.Exists(edge) ? edge : (File.Exists(chrome) ? chrome : null);
      if (browser != null) {
        ProcessStartInfo psi = new ProcessStartInfo();
        psi.FileName = browser;
        psi.Arguments = "--app=\"" + url + "\" --allow-file-access-from-files --user-data-dir=\"" + Path.Combine(Path.GetTempPath(), "gandhidham-metro-profile") + "\"";
        psi.UseShellExecute = false;
        Process.Start(psi);
      } else {
        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
      }
    } catch (Exception ex) {
      MessageBox.Show(ex.ToString(), "Gandhidham Metro 3D Launcher Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }
  }
}
