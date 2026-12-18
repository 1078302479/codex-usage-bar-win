# Codex UsageBar for Windows

[简体中文](README.md) · [Windows release](https://github.com/1078302479/codex-usage-bar-win/releases/tag/windows-v0.1.12) · [macOS edition](https://github.com/1078302479/codex-usage-bar/tree/main)

This standalone repository contains the Windows source, tests, installer, and documentation from the original project's Windows branch. Starting with v0.1.12, automatic checks, manual checks and downloads use this Windows repository. Users of v0.1.11 or earlier must install this build manually once.

See remaining short-window and weekly quota in the Codex sidebar. Hover for reset times in Beijing time, countdowns, and reset-credit details. Card details open expanded. **Use** takes you to the **Usage limit resets** section of Codex settings.

Hover over the sidebar quota, then click the pin in the upper-right corner of the flyout. The compact window opens in the same position and stays above other apps. Drag its header to move it or click its pin again to unpin and close it. [Pin button guide](windows/README.en.md#pin-the-quota-panel)

## Download and install

1. Install the official Codex app from the Microsoft Store on **Windows 11 x64**.
2. Download and run **CodexUsageBar-Windows-x64-Setup.exe**, then follow the wizard. The installer includes the runtime. [Download the EXE](https://github.com/1078302479/codex-usage-bar-win/releases/download/windows-v0.1.12/CodexUsageBar-Windows-x64-Setup.exe)
3. Save your work and exit Codex, then open **Codex UsageBar** from the desktop or Start menu.

This community preview generates a separate client copy from the installed Store app. The installer is unsigned, so Windows may display an unknown-publisher prompt. [Compatibility, upgrade and uninstall instructions](windows/README.en.md)

Starting with v0.1.1, each launch from a **Codex UsageBar** shortcut checks for Windows updates in the background. When an update is available, confirm to download it and open the setup wizard. Run the new installer once to upgrade from v0.1.0.

Open preferences from the notification-area icon or **Codex UsageBar Settings** in Start. You can check for updates, choose which sidebar details to display, and check the installed Store version of Codex for compatibility offline. After saving a display change, confirm the restart to apply it.

## Local build v0.1.10

- Preferences open centered on the screen containing the pointer and scroll vertically on shorter displays.
- After unpinning, hover or click the sidebar quota to reopen the flyout. Pin errors identify which stage failed.
- Reset-credit details refresh when needed. Retry failed queries directly from the flyout.

The GitHub download links point to the public **v0.1.12** prerelease. The Windows guide covers building and installing the local test version. [Build and install the local test version](windows/README.en.md#build-and-install-the-local-test-version)

## Windows screenshots

The regular quota flyout shows the outline pin in the upper-right corner and reset-credit details below the quotas.

<img src="docs/images/windows/sidebar-quota.png" width="380" alt="Regular quota flyout with an outline pin and reset-credit details">

The pinned window shows quota and reset times. Click the filled pin in the upper-right corner to unpin and close it.

<img src="docs/images/windows/pinned-quota.png" width="340" alt="Pinned quota window with a filled pin in the upper-right corner">

Both screenshots use sample data.

## Development

[Install from source and build the EXE](windows/README.en.md#install-from-source) · [Sidebar patch notes](windows/patch/README.md) · [Apache 2.0 license](LICENSE)
