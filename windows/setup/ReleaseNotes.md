## Windows 11 x64 测试版

从 v0.1.12 起，自动检查、手动检查和安装包下载均使用 Windows 独立仓库。v0.1.11 及更早版本需手动安装本版一次。

本版包含侧栏额度弹框、置顶小窗和偏好设置，增加设置实时预览，并适配将渲染资源拆分至 webview.asar 的 Codex 客户端。设置页预览使用示例数据，实际额度请查看 Codex 侧栏。

1. 先从 Microsoft Store 安装官方 Codex。保存工作，退出 Codex 和旧版 UsageBar 托盘。
2. 从 Assets 下载 **CodexUsageBar-Windows-x64-Setup.exe**，按向导安装，再从开始菜单打开 **Codex UsageBar**。
3. 请测试侧栏悬停、重置卡明细、置顶拖动和取消置顶，以及修改显示设置后保存并重启。反馈问题时请附上「兼容性」页中的版本和检测结果。

安装包未签名，Windows 可能提示发布者未知。安装程序会创建独立客户端副本，修改后的副本原签名失效。请核对随附的 SHA-256 文件。

## Windows 11 x64 prerelease

Starting with v0.1.12, automatic checks, manual checks and downloads use this Windows repository. Users of v0.1.11 or earlier must install this build manually once.

Redesigned quota popup, pinned window and settings with a live sample preview. Adds support for split webview.asar resources. Install official Codex from Microsoft Store first. Save your work, exit Codex and the UsageBar tray, then run **CodexUsageBar-Windows-x64-Setup.exe** from Assets. Launch **Codex UsageBar** from Start.

The installer is unsigned. It creates a separate client copy whose original signature becomes invalid. Verify the SHA-256 file before installing.
