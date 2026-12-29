# 千岛小游戏空架构

catalog.json 使用 schema 2、Kit API 1。请配合支持 schema 2 的 qdmp-game-kit 使用。每种架构提供一个 play.js，入口包含初始化、reset、update 和 draw。仅交付千岛 EMG 包。首次运行只有空画布，不包含玩法、关卡、计时或素材。

| 目录 | 起点 |
| --- | --- |
| canvas2d | 2D 画布 |
| webgl | 图形上下文和呈现接口，允许时使用 2D 兼容绘制 |
| pixi | CanvasRenderer 和空舞台 |

用 `qdmp game plan "<需求>"` 查看架构和方向，`qdmp game init ./my-game "<需求>"` 创建新工程。在工程的 source/runtime/play.js 实现需求，并在 resources.json 登记媒体。只把公开参数放入 gamePublic。

运行 `node --test test/*.mjs` 检查目录。千岛 EMG 编译、资源校验和运行时适配由 Kit 维护。

## 引擎与许可

本仓库只保存空架构和兼容版本。CLI 复用 Taro 模板的 Git 浅克隆流程，通过 HTTPS 拉取默认分支。新建时只提取 catalog.json、resources.json、两份空白 EMG 配置和三个 play.js。仓库内的说明、Git 元数据与测试不会进入工程。暂不开放 Cocos。PixiJS 的运行时与声明由配套 Kit 提供。千岛 EMG 包需保留对应的引擎许可及第三方声明。

## 迭代与验收

已有项目从自身源码和模板锁继续开发。模板更新只影响后续新建，禁止在原项目上覆盖初始化。微信小游戏由 Kit 直接转换成独立 EMG 工程，保留原始逻辑，不套用空模板。

2026-12-29 在 Android 16、千岛 6.74.0、SDK 10063 上，对基于三个空架构开发的独立工程做了局域网扫码验收。Canvas 2D、PixiJS CanvasRenderer 和 WebGL 的 2D 兼容路径可玩。原生 WebGL 与 iOS 真机仍待验收。实际玩法、应用身份、素材、调试码和设备日志不进入模板包。
