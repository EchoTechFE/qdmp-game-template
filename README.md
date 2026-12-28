# 千岛小游戏模板

内部模板仓库。采用与 qdmp-taro-template 一致的 qdmp-config.json 和 frontend/qdmp.json，保留空应用身份。游戏采用所选玩法的独立双端入口，无需普通小程序的 Go 后端或 Taro 页面。需要 qdmp-game-kit API 1 及提供 game 命令的 qdmp-cli。将三个仓库并列检出，或设置 QDMP_GAME_TEMPLATES 和 QDMP_GAME_KIT。

```sh
qdmp game doctor
qdmp game plan '分层河岸、八方向动画和密集弹幕'
qdmp game init ./lantern '拖动灯笼护送八只萤火虫，躲避三十张飞纸'
qdmp game build ./lantern
qdmp game verify ./lantern
```

| 模板 | 千岛入口 | 适合 | 验证边界 |
| --- | --- | --- | --- |
| canvas2d | Furina game | 轻量 2D、接雨、棋盘、避礁 | 云下小伞在 Android 16 已验证窗口适配和拖动 |
| webgl | EMP 页面 | 空间投影、光门、叠塔、峡谷 | 穿越光门的页面 WebGL 已验证，禁用原生游戏 WebGL 和 WebGPU 选型 |
| pixi | EMP 页面 | 精灵、图集、跑酷、弹幕 | 萤火护送的 PixiJS 7.4.3 CanvasRenderer 已验证，需离屏画布 |
| cocos-node | EMP 页面 | 节点层级、事件、切轨 | 轨道调度使用 Creator 3.8.8 cc.Node 和 2D 适配器，未启动 Director 和完整场景 |

Android 16、千岛 6.74.0、SDK 10063 的实测限于上述原样例。新工程、微信端、iOS 和 variants 扩展玩法须各自验收。不得将此内部集合当作七类正式发布版。

## 源码约定

- catalog.json 声明 schema、kitApi、版本和四套模板，每个模板包含 adapter、host、gameplay 和 variants。新增玩法需同时提供对应的 play.js、关卡和规则文件，更新版本与回归用例。
- play.js 导出接收视图的场景工厂，返回 reset、update、draw，可选 press、resize、resume。退出使用 onDispose 释放资源。引擎运行时、第三方许可证、帧循环、触控和页面 Canvas 适配由 Kit 在创建工程时装配。
- 微信和千岛共享 source/runtime。素材放在该目录并登记 resources.json 的 local。生成后使用 v.options.media 获取各端路径。首局无需网络，远程媒体与数据库记录由单独授权的发布流程维护。不要将上传凭证、应用密钥或私人数据放入模板。
- 仅拷贝选中的玩法和适配器，避免多个引擎进入同一包。engine.js、renderer.js、graphics.js 等适配器文件由 Kit 提供。模板不能覆盖同名引擎文件。
