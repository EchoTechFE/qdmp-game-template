# 千岛小游戏空架构

catalog.json 使用 schema 2、Kit API 1。请配合支持 schema 2 的 qdmp-game-kit 使用。每种架构提供一个 play.js，入口包含初始化、reset、update 和 draw。首次运行只有空画布，不包含玩法、关卡、计时或素材。

| 目录 | 起点 |
| --- | --- |
| canvas2d | 2D 画布 |
| webgl | 图形上下文和呈现接口 |
| pixi | CanvasRenderer 和空舞台 |
| cocos-node | Cocos 节点树和 2D 画布 |

用 `qdmp game plan "<需求>"` 查看架构和方向，`qdmp game init ./my-game "<需求>"` 创建新工程。在工程的 source/runtime/play.js 实现需求，并在 resources.json 登记媒体。只把公开参数放入 gamePublic。

运行 `node --test test/*.mjs` 检查目录。双端编译、资源校验和运行时适配由 Kit 维护。

## 引擎与许可

本仓库只保存空架构和兼容版本。新建 cocos-node 需要开发者在本地通过 QDMP_COCOS_ENGINE 指定有权使用且匹配摘要的 Creator 3.8.8 微信核心文件绝对路径，先确认 `qdmp game doctor` 返回 cocos.available。模板不附带 Creator 导出。PixiJS 的运行时与声明由配套 Kit 提供。微信和千岛成品都要保留对应的引擎许可及第三方声明。
