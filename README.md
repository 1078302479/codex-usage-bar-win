# Codex UsageBar for Windows

[English](README.en.md) · [Windows 发布页](https://github.com/1078302479/codex-usage-bar-win/releases/tag/windows-v0.1.12) · [macOS 版](https://github.com/1078302479/codex-usage-bar/tree/main)

这是从原项目 Windows 分支拆出的独立仓库，包含 Windows 源码、测试、安装器和文档。从 v0.1.12 起，自动检查、手动检查和安装包下载均使用 Windows 独立仓库。v0.1.11 及更早版本需手动安装本版一次。

在 Windows 版 Codex 的左侧导航栏查看短周期和每周剩余额度。悬停可查看北京时间的重置时间、倒计时和重置卡明细。卡片明细默认展开，点击「使用」可定位到 Codex 设置里的「使用限额重置」。

悬停侧栏额度后，点击弹框右上角的图钉「置顶额度弹框」，即可在原位置打开跨应用置顶小窗。拖动标题栏可移动小窗，再点小窗右上角的图钉「取消置顶并关闭」即可关闭。 [置顶按钮使用说明](windows/README.md#置顶额度弹框)

## 下载与安装

1. 在 **Windows 11 x64** 上通过 Microsoft Store 安装官方 Codex。
2. 下载并双击 **CodexUsageBar-Windows-x64-Setup.exe**，按向导完成安装。运行环境已包含在安装包里。[直接下载 EXE](https://github.com/1078302479/codex-usage-bar-win/releases/download/windows-v0.1.12/CodexUsageBar-Windows-x64-Setup.exe)
3. 保存工作并退出当前 Codex，再从桌面或开始菜单打开 **Codex UsageBar**。

这是社区预览版。安装程序从本机的 Store 版 Codex 生成独立副本。安装包尚未签名，Windows 可能提示发布者未知。[兼容性、升级和卸载说明](windows/README.md)

从 v0.1.1 起，每次通过 **Codex UsageBar** 快捷方式打开时都会在后台检查 Windows 更新。发现新版后，可确认下载并打开安装向导。v0.1.0 用户需要先手动运行一次新版安装包。

从任务栏右下角的托盘图标或开始菜单的 **Codex UsageBar Settings** 打开偏好设置。这里可以检查更新、选择侧栏显示内容，并离线检测本机商店版 Codex 的兼容性。保存显示选项后，确认重启即可应用。

## 本机构建 v0.1.10

- 偏好设置首次打开时在鼠标所在的屏幕居中，屏幕高度不足时可纵向滚动。
- 取消置顶后可再次悬停或点击侧栏额度。打开置顶小窗失败时，提示会指出失败环节。
- 重置卡明细在需要时主动刷新，查询失败后可在弹框里重试。

GitHub 下载链接指向公开预发布版 **v0.1.12**。本机构建的生成和安装步骤见 Windows 指南。 [构建与安装本机测试版](windows/README.md#构建与安装本机测试版)

## Windows 界面截图

普通额度弹框的右上角是空心图钉，弹框下方展示重置卡明细。

<img src="docs/images/windows/sidebar-quota.png" width="380" alt="普通额度弹框，右上角有空心图钉，下方显示重置卡明细">

置顶小窗显示额度和重置时间。右上角的实心图钉用于取消置顶并关闭小窗。

<img src="docs/images/windows/pinned-quota.png" width="340" alt="置顶额度小窗，右上角有实心图钉">

两张截图均使用示例数据。

## 开发

[从源码安装及构建 EXE](windows/README.md#从源码安装) · [侧栏补丁原理](windows/patch/README.md) · [Apache 2.0 许可证](LICENSE)
