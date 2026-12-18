# Codex UsageBar for Windows

[简体中文](README.md) · [Technical notes](patch/README.md) · [macOS branch](https://github.com/1078302479/codex-usage-bar/tree/main)

See short-window and weekly quota in the Codex desktop sidebar. Hover for reset times, countdowns, and reset-credit details. **Use** opens the official Usage limit resets settings section, where you can confirm redemption.

This experimental community build generates a separate client copy from your installed client. Modifying the copy invalidates the original executable signature. If Windows or your organization blocks the copy, use the official installation. Project source is licensed under [Apache 2.0](../LICENSE).

Source builds embed the settings page using WebView2. The preview uses sample data while the sidebar reads client data. High contrast mode or a WebView2 initialization failure selects the native settings form. The first build downloads and verifies the WebView2 SDK from NuGet.

## Install

1. Install the official Microsoft Store edition of Codex on Windows 11 x64.
2. Open [Windows releases](https://github.com/1078302479/codex-usage-bar-win/releases), download `CodexUsageBar-Windows-x64-Setup.exe` from **Assets** in the newest release and run it.
3. Save your work and exit Codex, then open **Codex UsageBar** from the desktop or Start menu.

Setup includes Node.js and dependencies. Leave several GB free for the locally generated client copy. Setup is unsigned and checks the Store client for compatibility. It was tested with internal build `26.1103.31037` in Store package `26.1103.3517.0`.

Starting with v0.1.2, setup and shortcuts use the project's Windows launcher. The setup wizard explains the effect on the local client's original signature. [Signing and antivirus review notes in Chinese](setup/Security.md)

Install the newest version manually once to switch from v0.1.11 or earlier to this repository’s update channel.

Rerun setup after a Store client update to rebuild the local copy. Use **Settings → Apps → Installed apps → Codex UsageBar (Windows)** to uninstall. For installation failures, see `%LOCALAPPDATA%\CodexUsageBar-setup.log`.

## Software updates

At startup and every hour the tray checks whether 24 hours have passed since the last successful check. Manual checks bypass this interval. Preview releases are enabled by default. Save changes to apply channel preferences. If GitHub rate-limits API requests, UsageBar tries the releases page for version and checksum information.

Open the update from the tray or the sidebar flyout on clients with pin support. Review the release notes, then download and verify the installer. You can cancel during download. Save your work before confirming installation. UsageBar requests a graceful shutdown of its client copy and reopens it after successful installation. If updating fails, use [Windows releases](https://github.com/1078302479/codex-usage-bar-win/releases).

## Pin the quota panel

1. Hover over the quota numbers in the Codex sidebar to open the quota flyout.
2. Click the pin in the upper-right corner of the flyout. The compact window opens in the same position, shows quota and reset times, and stays above other apps when you click elsewhere or switch apps.
3. Drag the header to reposition the window. Click the filled pin in its upper-right corner to unpin and close it. Hover over the sidebar quota again to reopen the regular flyout.

If the pin is missing, check that at least one quota row is enabled in preferences and that **Codex compatibility** reports support for the pinned window. Reset-credit details are available in the regular flyout.

[Settings and flyout preview](../docs/images/windows/settings.png) · [Pinned window preview](../docs/images/windows/pinned-preview.png)

## Settings window

After launching Codex UsageBar, click its notification-area icon to open preferences. The icon may be under the hidden-icons chevron. You can also open **Codex UsageBar Settings** from Start. Closing preferences leaves the icon running. Right-click it to open or restart Codex, or exit the tray. Preferences open centered on the screen containing the pointer and scroll vertically on shorter displays.

Preferences show the installed version and let you check for and download updates or configure automatic checks and preview releases. Choose short-window quota, weekly quota, reset times and countdowns, reset credits, and whether card details start expanded.

**Codex compatibility** checks the installed Store app offline when preferences open. It lists the package version, client build, and support for sidebar quota, reset-credit details, and the pinned window. Use the recheck button after updating Codex.

After saving a display change, confirm the restart to apply it. Codex closes and reopens automatically. If you postpone, the settings apply on the next full launch. Before running an installer manually or uninstalling, quit Codex and choose **Exit tray** from the notification icon menu.

## Install from source

Install Git, Node.js 22+, and pnpm first. Run these commands from the repository root.

```powershell
pnpm --dir windows install --frozen-lockfile
powershell -NoProfile -File windows/Install-Sidebar.ps1
```

Save your work and exit the running client. Open **Codex UsageBar (Windows)** from the desktop, or run `powershell -NoProfile -File windows/patch/Open-SidebarClient.ps1` from the repository root. Use `-SourceApp` to provide the original app directory manually or `-SkipShortcut` to skip creating the desktop shortcut.

## Update or remove a source installation

Run `git pull --ff-only` and `pnpm --dir windows install --frozen-lockfile`. Exit the test copy, move `.local/windows-sidebar-client` to a backup location, and rerun the installer. Follow the same copy-and-install steps after an official client update. The installer checks the updated client for compatibility.

To restore the generated copy, exit it and run the following commands.

```powershell
$stage = (Get-Content .local/windows-sidebar-active-stage.txt -Raw).Trim()
node windows/patch/manage.mjs restore .local/windows-sidebar-client $stage
```

To uninstall, exit the copy and remove its desktop shortcut and generated project files under `.local`. Launch the official client from its normal Windows entry. For bug reports, include the Windows and client versions and redacted errors.

Run the automated checks with `pnpm --dir windows test`.

## Build and install the local test version

Download a build from [Windows releases](https://github.com/1078302479/codex-usage-bar-win/releases) or use the commands below to build from a local checkout.

Install Inno Setup 6.7.4, then run these commands from the repository root.

```powershell
pnpm --dir windows install --frozen-lockfile
./windows/setup/Build-Installer.ps1 -Compiler '<path to ISCC.exe>' -Version 0.1.12
```

The build downloads and verifies a pinned Node.js x64 runtime and writes the EXE and SHA-256 checksum to `.local/windows-package`. Save your work and quit Codex, then choose **Exit tray** from the UsageBar notification-area icon. Run the generated `CodexUsageBar-Windows-x64-Setup.exe`, then reopen **Codex UsageBar** from the desktop or Start menu.
