# Codex UsageBar for Windows

[简体中文](README.md) · [All releases](https://github.com/1078302479/codex-usage-bar-win/releases) · [macOS edition](https://github.com/1078302479/codex-usage-bar/tree/main)

See your **remaining 5-hour and weekly quotas** in the Codex sidebar. Hover for reset countdowns and expiring credits, or pin a compact window above other apps.

**[Download for Windows 11 x64 · v0.1.12](https://github.com/1078302479/codex-usage-bar-win/releases/download/windows-v0.1.12/CodexUsageBar-Windows-x64-Setup.exe)** · [Prerelease notes and SHA-256](https://github.com/1078302479/codex-usage-bar-win/releases/tag/windows-v0.1.12)

> **Upgrading from v0.1.11 or earlier?** Install v0.1.12 manually once. Older versions still check the original repository. Starting with this release, automatic checks, manual checks and downloads all use this repository.

![Settings preview with sidebar options, quota bars and reset credits](docs/images/windows/settings.png)

The settings preview uses sample data. The sidebar reads your quotas and actual short-window duration from Codex.

## Install and launch

1. Install the official Codex app from Microsoft Store on Windows 11 x64.
2. Save your work and exit Codex. If upgrading, also right-click the UsageBar tray icon and choose **Exit tray**.
3. Run `CodexUsageBar-Windows-x64-Setup.exe`, then open **Codex UsageBar** from the desktop or Start menu.

This community preview creates a separate copy of the Store app and leaves the original installation intact. Modifying the copy invalidates its original signature. The installer is unsigned, so Windows may show an unknown publisher warning. [Signing notes in Chinese](windows/setup/Security.md)

## Quotas and reset credits

- **Hover** over the sidebar percentages to see reset times in Beijing time and countdowns. An asterisk marks data that has not changed for over five minutes.
- **Pin** the flyout to keep quotas visible across apps. Drag the title bar to move it and click the pin again to close it. [Dark mode preview](docs/images/windows/pinned-preview.png)
- **Expand reset credits** in the regular flyout to see individual expirations and how many expire within 72 hours. Clicking **Use** opens the usage limit reset section in Codex, where you decide whether to redeem a credit.

## Preferences

Click the notification-area icon or open **Codex UsageBar Settings** from Start.

| Tab | What you can do |
| --- | --- |
| Sidebar | Preview quota windows, countdowns and credit details. Save and confirm a Codex restart to apply changes. |
| Updates | Check manually or toggle startup checks. After you confirm the download, UsageBar verifies SHA-256 before opening the installer. |
| Compatibility | Check the installed Store app offline for sidebar, reset credit and pinned window support. |

[Installation, upgrades and removal](windows/README.en.md) · [Build from source](windows/README.en.md#build-and-install-the-local-test-version) · [Sidebar patch notes](windows/patch/README.md) · [Apache 2.0 license](LICENSE)
