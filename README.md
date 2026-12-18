# Codex UsageBar for Windows

[English](README.en.md) · [所有版本](https://github.com/1078302479/codex-usage-bar-win/releases) · [macOS 版](https://github.com/1078302479/codex-usage-bar/tree/main)

在 Codex 左侧栏直接查看 **5 小时和每周剩余额度**。悬停查看重置倒计时和重置卡到期时间，点击图钉就能在切换应用后继续查看额度。

**[下载 Windows 11 x64 安装包 · v0.1.12](https://github.com/1078302479/codex-usage-bar-win/releases/download/windows-v0.1.12/CodexUsageBar-Windows-x64-Setup.exe)** · [预发布说明与 SHA-256](https://github.com/1078302479/codex-usage-bar-win/releases/tag/windows-v0.1.12)

> **从 v0.1.11 或更早版本升级？** 请手动安装一次 v0.1.12。旧版仍检查原仓库，从本版开始，自动检查、手动检查和安装包下载都使用当前仓库。

![偏好设置中的侧栏开关、额度弹框和重置卡示例](docs/images/windows/settings.png)

图中为设置页的示例数据。实际额度来自 Codex 客户端，短周期长度以账号返回的数据为准。

## 安装与启动

1. 在 Windows 11 x64 上通过 Microsoft Store 安装官方 Codex。
2. 保存工作并退出 Codex。升级时还要右键单击 UsageBar 托盘图标，选择「退出托盘」。
3. 运行下载的 `CodexUsageBar-Windows-x64-Setup.exe`，完成安装后，从桌面或开始菜单打开 **Codex UsageBar**。

这是社区预览版。安装程序根据本机 Store 版生成独立副本，保留官方安装文件。副本的原始签名会失效，安装包也尚未签名，Windows 可能提示发布者未知。[签名说明](windows/setup/Security.md)

## 查看额度与重置卡

- **悬停查看**　将鼠标移到侧栏百分比上，查看北京时间的重置时刻和倒计时。百分比旁的 `*` 表示数据已超过 5 分钟未更新。
- **置顶小窗**　点击弹框右上角的图钉，拖动标题栏调整位置。再次点击图钉即可关闭。[查看深色小窗预览](docs/images/windows/pinned-preview.png)
- **使用重置卡**　在普通弹框中展开重置卡，查看未来 72 小时内到期的数量和逐卡明细。点击「使用」会跳到 Codex 的「使用限额重置」，由你确认是否使用。

## 偏好设置

点击任务栏托盘图标，或从开始菜单打开 **Codex UsageBar Settings**。

| 页面 | 可以做什么 |
| --- | --- |
| 侧栏显示 | 选择额度周期、倒计时和重置卡明细。预览满意后，保存并确认重启 Codex。 |
| 软件更新 | 手动检查新版，或开关启动时自动检查。确认下载后，程序会校验 SHA-256 再打开安装向导。 |
| 兼容性 | 离线检测本机 Store 版 Codex 对侧栏额度、重置卡明细和置顶窗口的支持。 |

[安装、升级与卸载](windows/README.md) · [从源码构建](windows/README.md#构建与安装本机测试版) · [侧栏补丁原理](windows/patch/README.md) · [Apache 2.0 许可证](LICENSE)
