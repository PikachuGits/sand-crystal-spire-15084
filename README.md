# 沙晶高塔 · SANDSPIRE

一题独立的 Phaser 3 困难平台跳跃工程。扮演白袍旅人，在跳跃顶点冲碎晶墙，穿过五座金门。九次机会用完即失败。每层还有一枚可选的金色星晶。

![沙晶高塔封面](evidence/01-title.png)

## 运行参考成品

使用 Node.js 22.22.3、npm 10.9.8、支持中文的桌面 Chromium 和键盘。两个目录各有 .nvmrc、package.json 和 package-lock.json。首次安装需访问 npm 公共仓库。项目无后端，安装完成后运行游戏无需联网。

从解压根目录进入成品，执行以下命令。

```sh
cd solution
npm ci
npm run dev
```

打开 http://127.0.0.1:35084/ 。按 H 看说明，Enter 开始。按住 → 向前，在第一座平台约四分之三处按空格，接近最高点时点按 X。冲过蓝墙后松开方向键，落到平台上再起跳。角色头顶蓝色菱形亮起代表冲刺已恢复。

| 操作 | 键位 |
|---|---|
| 水平移动、转向 | ← → 或 A D |
| 跳跃 | 空格 |
| 水平冲刺 | X 或 Shift，松开再按才会触发下一次 |
| 暂停或继续 | Esc，失焦自动暂停攀登 |
| 从第一层重开 | R，结算时也可按 Enter |
| 返回封面 | 结算时 Esc |
| 音效开关 | M |

开发服务启动时执行一次构建。修改源码后重新运行 npm run build 并刷新，或重启服务。按 Ctrl+C 停止。端口占用时可设置环境变量 PORT=0 自动分配，以终端输出为准。构建目录 dist 需要用 HTTP 打开。

## 运行起始工程

在解压根目录另开终端。

```sh
cd starter
npm ci
npm run dev
```

打开 http://127.0.0.1:35085/ 。左右键移动小人。该版本只提供绘图、输入与固定步长框架，留给答题者实现完整跳跃与通关流程。见 [起始说明](starter/README.md)。

## 复验

在已执行 npm ci 的 solution 目录运行以下命令。第一次测试需要下载 Playwright 对应的 Chromium Headless Shell。Linux 环境须具备浏览器系统依赖和中文字体。

```sh
npm run build
npx playwright-core install chromium --only-shell
npm test
```

若已有兼容的 Chromium，可设置 CHROMIUM_PATH 为可执行文件完整路径，跳过下载并运行 npm test。实测为 macOS arm64、Node 22.22.3、Playwright Core 1.66.1、Chromium 161.0.8219.4（1260）。只跑纯逻辑时，在构建后执行 node tests/logic.mjs。两个工程都安装好依赖后，可在 macOS 或 Linux 下从 solution 额外执行 node tests/dev-smoke.mjs，用刚安装的默认浏览器验证两个 npm run dev 服务。该辅助脚本使用 POSIX 进程组。

npm test 自动重建、断言状态、启动随机本地端口、回放键盘与鼠标操作，截图写入 solution/reports，任一断言失败则非零退出。普通页面随浏览器刷新自动推进。测试网址带 ?frames 时仅由测试器调用帧推进和状态读取接口，两者共用同一输入、场景和逻辑。回放不写坐标、不跳关。请使用普通网址游玩。

## 材料导览

- [原始要求与题面](brief/README.md) · [需求与验收映射](brief/ACCEPTANCE.md) · [Agent 试玩评分表](brief/PLAYTEST.md)
- [设计迭代与实测反馈](DESIGN.md) · [来源及许可](SOURCES.md) · [第三方声明](licenses/)
- [干净安装与实时时钟移动记录](evidence/environment.log) · [全量断言与动作日志](evidence/tests.log) · [截图目录](evidence/)
- solution/src 下 model.ts 管理关卡与固定步长状态，art.ts 生成像素画，view.ts 合成界面和特效，main.ts 负责 Phaser 场景、精灵、输入和声音。solution/tests/route.mjs 保存逐帧策略。

![破墙时刻](evidence/06-dash.png)
