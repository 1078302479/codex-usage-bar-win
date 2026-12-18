## Windows 11 x64 · 侧栏与偏好设置修复

- 新版 Codex 把账号放在侧栏底部时，账号右侧会显示两行剩余额度，保留原生图标。悬停可向上展开详情。旧版竖栏仍使用原布局。
- 修复新版偏好设置加载问题。若仍需使用系统设置界面，窗口会显示失败环节，便于反馈。

**升级后如何检查**　保存工作并退出当前 Codex，从开始菜单打开 **Codex UsageBar**。检查左下角额度、悬停弹框及置顶。再点击托盘图标，确认偏好设置能显示实时预览。

v0.1.12 和 v0.1.13 可在「软件更新」中检查本版。若检查失败或使用更早版本，请先安装 Microsoft Store 版 Codex，退出 Codex 和 UsageBar 托盘，核对 Assets 中的 SHA-256 后运行 **CodexUsageBar-Windows-x64-Setup.exe**。安装包未签名，独立客户端副本的原签名失效。

## Windows 11 x64 prerelease

Quota percentages now appear beside the account in the new sidebar footer. Hover to open details above the percentages. The original icon and vertical rail layout are preserved. This build also addresses settings startup and identifies the failure stage if the native fallback opens.

Save your work, exit Codex and launch **Codex UsageBar** from Start. For manual installation, first install Microsoft Store Codex and exit the UsageBar tray. Verify SHA-256 before running the EXE from Assets. The installer is unsigned and the separate client copy loses its original signature.
