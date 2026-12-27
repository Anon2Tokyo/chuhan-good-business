# 楚汉争霸是门好生意（Chuhan Is Good Business）

一款面向 **TapTap H5 小游戏（纯激励视频 IAA 变现）** 的 3D 历史黑色幽默策略游戏。  
玩家扮演夹在楚汉鸿沟之间的军需巨贾（敖仓大掌柜），同时向项羽（西楚）与刘邦（汉王）兜售粮草、兵甲、器械与城防；**绝不能让任何一方赢下战争——谁先灭国，你就破产！**

> 上游玩法与引擎原型基于已获授权的 [war-is-good-business](https://github.com/Anon2Tokyo/war-is-good-business)（已完整 clone 至同级目录 `../war-is-good-business` 作参考）。

## 目录结构

```text
chuhan-good-business/
├── src/
│   ├── game/             # 核心模拟、科技树、车队、渲染、UI（已剥离 PostHog 海外上报）
│   ├── assets/           # 2D 货物 / 城防 / 商行秘术 WebP 插画（待逐批替换为楚汉版画）
│   ├── sfx/              # 音效资源（后续转为 MP3/OGG + 古风音效）
│   ├── fonts/            # 字体文件
│   ├── roster.bin        # 编译后的 3D 顶点色兵模二进制包
│   ├── tap-bridge.js     # TapTap H5 激励视频 & 生命周期适配桥（本地浏览器自动 Mock）
│   ├── index.html        # 入口模板
│   └── style.css         # HUD 与弹窗样式（待切换秦汉漆器黑金/朱砂主题）
├── forge/                # 3D GLB 模型源目录与 catalog.json
├── scripts/
│   ├── build-web.cjs     # 拆包构建脚本，输出可直接部署/上传 TapTap 的 dist/
│   ├── dev-server.cjs    # 零依赖本地静态开发服务器
│   └── roster-build.cjs  # GLB -> src/roster.bin 打包工具
├── docs/
│   └── ASSET-PLAN.md     # 美术 / UI / 3D 模型 / 音效落地改造方案
└── .agents/skills/       # 已拉取的 GitHub 专业游戏开发 Agent Skills
```

## 快速启动

```bash
# 构建拆包版 dist/（适合 TapTap H5 小游戏）
npm run build

# 构建并启动本地静态预览（http://127.0.0.1:4173/）
npm run dev
```
