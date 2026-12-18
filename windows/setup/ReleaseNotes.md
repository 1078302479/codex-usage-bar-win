## Windows 11 x64 · 软件更新体验改进

- 托盘常驻期间每 24 小时自动检查一次。发现新版后在托盘菜单和支持置顶的额度弹框中提示，启动时不再弹窗打断工作。
- 在「软件更新」查看上次成功检查时间和版本说明。默认接收预发布版，也可关闭。
- 下载时显示进度，可取消或重试。校验通过后，保存工作并确认「安装并重启」。
- GitHub API 限流时尝试从发布页获取更新，慢速下载不再受原来的 3 分钟总时限影响。

**升级提示**　v0.1.12 可在「软件更新」中检查本版，升级时仍使用旧版安装向导。新版流程从安装本版后生效。若检查失败或使用 v0.1.11 及更早版本，请手动安装。

首次安装需要 Microsoft Store 版 Codex。手动安装前请保存工作，退出 Codex 和 UsageBar 托盘，核对 Assets 中的 SHA-256 后运行 **CodexUsageBar-Windows-x64-Setup.exe**。安装包未签名，安装程序生成的独立客户端副本原签名失效。

## Windows 11 x64 prerelease

Daily background checks now surface updates in the tray and supported quota flyouts. Review release notes, track or cancel downloads, then confirm installation and restart after verification. Preview releases remain enabled by default. Updates can use the releases page when GitHub rate-limits the API.

Version 0.1.12 still uses the previous wizard for this upgrade. Install manually if checks fail or you use v0.1.11 or earlier. Install Microsoft Store Codex first, save your work, quit Codex and the UsageBar tray, verify the SHA-256 checksum and run the EXE from Assets. The installer is unsigned and the separate client copy loses its original signature.
