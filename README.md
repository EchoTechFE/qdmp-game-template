# 千岛小游戏模板

**开发预览，尚未正式发布。** [小游戏 Skill](https://github.com/EchoTechFE/qdmp-game-skill) 提供选型和验收指导。本仓库仅提供模板。

采用与 qdmp-taro-template 一致的 qdmp-config.json 和 frontend/qdmp.json，保留空应用身份。游戏采用所选玩法的独立双端入口，无需普通小程序的 Go 后端或 Taro 页面。需要 qdmp-game-kit API 1 及提供 game 命令的 qdmp-cli。将三个仓库并列检出，或设置 QDMP_GAME_TEMPLATES 和 QDMP_GAME_KIT。

```sh
qdmp game doctor
qdmp game plan '分层河岸、八方向动画和密集弹幕'
qdmp game init ./lantern '拖动灯笼护送八只萤火虫，躲避三十张飞纸'
qdmp game build ./lantern
qdmp game verify ./lantern
```

| 模板 | 千岛入口 | 适合 | 验证边界 |
| --- | --- | --- | --- |
| canvas2d | Furina game | 轻量 2D、接雨、棋盘、避礁、飞船过门、2D 叠塔 | 云下小伞需核对窗口适配和拖动 |
| webgl | Furina game | 空间投影、光门、叠塔、峡谷 | 穿越光门须测原生 WebGL 创建及首帧，禁用 WebGPU |
| pixi | Furina game | 精灵、图集、跑酷、弹幕 | 萤火护送的 PixiJS 7.4.3 CanvasRenderer，需离屏画布 |
| cocos-node | Furina game | 节点层级、事件、切轨 | 轨道调度使用 Creator 3.8.8 cc.Node 和 2D 适配器，未启动 Director 和完整场景 |

测试者扫码确认四款 EMG V1 体验版均能正常显示和操作。云下小伞与穿越光门使用 Canvas 2D，萤火护送使用 PixiJS CanvasRenderer，轨道调度使用 Cocos Node。此前 Android 16 上原生 EMG WebGL 上下文创建失败，仍需单独验证真实首帧、交互与恢复。新工程、微信端、iOS 和扩展玩法须各自验收。

## 穿越光门

配套 Kit 0.3.1-internal.1 或更新兼容版本。普通飞船过门和显式 2D 请求使用 canvas2d。选择 gate-flight 时，Kit 复用 templates/webgl/play.js 中的关卡、投影和计分规则，搭配 templates/canvas2d/graphics.js。无需创建 GL 上下文、读取像素或加载网页。默认八道门，漏三次结束。明确要求 WebGL 时使用独立 GL 渲染器，不能将 2D 计为 GPU 验收通过。

## 源码约定

- catalog.json 声明 schema、kitApi、版本和四套模板，每个模板包含 adapter、host、gameplay 和 variants。新增玩法需同时提供对应的 play.js、关卡和规则文件，更新版本与回归用例。
- play.js 导出接收视图的场景工厂，返回 reset、update、draw，可选 press、resize、resume。退出使用 onDispose 释放资源。引擎运行时、第三方许可证、帧循环、触控和小游戏 Canvas 适配由 Kit 在创建工程时装配。
- 微信和千岛共享 source/runtime。素材放在该目录并登记 resources.json 的 local。生成后使用 v.options.media 获取各端路径。首局无需网络，远程媒体与数据库记录由单独授权的发布流程维护。不要将上传凭证、应用密钥或私人数据放入模板。
- 仅拷贝选中的玩法和适配器，避免多个引擎进入同一包。Kit 提供引擎文件及 WebGL 渲染器。穿越光门的 2D 渲染器由 templates/canvas2d/graphics.js 提供，不能覆盖同名引擎文件。

## Cocos 节点兼容与回归

本版使用 `creator-3.8.8-node-v2`。生成前核对 `qdmp game doctor` 返回的 cocos.compatibility 与 catalog.json 声明相同，且包含 engineSha256。缺失时更新 Kit。保留 Kit 注入的 engine.js 和 play.js 的分阶段错误检查。仅在适配器作用域内提供方向回调，窗口变化由游戏入口处理。宿主缺少方向 API、平台、系统或语言字段时仍要能创建节点。无需开启传感器权限。

在可信 Kit 仓库运行 `npm ci` 和 `npm test`，再到本仓库执行以下命令。Kit 可与本仓库并列检出或通过 QDMP_GAME_KIT 指定。

```sh
node --test test/cocos-node.test.mjs
```

用例生成临时的两列车独立工程，在无方向监听的四种系统信息下分别执行微信和千岛编译产物，验证首帧绘制调用、暂停恢复、切错轨失败、重开并切对轨通关。测试还会移除临时副本中的方向监听，验证 inspect、build、verify 阻止使用退化版本。测试代码不进入游戏包。

模板、执行库或编译器变更后须重跑。发版验收另测实际独立包，逐端记录画面、点击发车、道岔锁定前后、结算、重开和后台恢复。历史 Android 独立修复版仅确认渲染，合集的操作结果单独记录。

## 游戏配置

应用 loader 为 EMG，客户端 runtimeType 和 entryPagePath 均为 game。生成后只在项目根目录 qdmp-config.json 配置 appId、devAppId。gamePublic 仅支持 channel、assetBaseUrl 和 apiBaseUrl，编译后从 v.options.gamePublic 读取。密钥仅供后端或本地工具使用。空白模板不要写入任何真实账号或凭证。

dist/qiandao.zip 不带身份。CLI 为单主包加入 main/qdmp.json，最终压缩包不得超过 8 MiB。调试先执行 game verify，再在已授权项目中启动 qdmp debug --no-build。旧 EMP 扫码记录和离线回归均不代表 EMG 真机通过。
