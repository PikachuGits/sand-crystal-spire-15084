# 来源与授权

## 本题内容

题目原始需求来自委托方提供的 B2 #06072 开发要求，保留与本题相关的需求及验收条款。题目设计、工程代码和图形由本题交付方使用 Codex 辅助创作。版本 1.0.0。原始需求与第三方组件保留各自权利。

在交付方享有并可授权的权利范围内，授予接收方对本交付原创部分永久、全球、非独占、免版税、可转授权的使用许可，包括复制、存储、运行、展示、分发、改写、加工、制作衍生作品及商业使用，明确包括构建数据集、AI 模型训练、微调、测试、评测和研究。本许可不改变下列第三方条款。

| 内容 | 可追溯位置及生成方式 |
|---|---|
| 自编游戏与场景 | solution/src/model.ts、main.ts、view.ts，手工定义关卡几何和状态，独立设计参数 |
| 可复用素材 | 两份 src/art.ts，几何图元及字符像素矩阵生成角色、天空、建筑、晶体和机关。view.ts 含自绘标题字形与粒子。中文界面调用系统字体，未附字体文件 |
| 短音效 | main.ts 中 Web Audio 三角波与包络实时合成，无音乐、采样或第三方音频 |
| 起始工程与工具 | starter/src/main.ts、构建与本地服务脚本、solution/tests，均为本题编写 |
| 证明材料 | evidence 中 PNG 为本地 Chromium 实际画布截图，日志来自预设输入，不包含真实玩家记录。无用户账户、生产数据、密钥、遥测或远程游戏资源 |

## 锁定组件

两个 package-lock.json 给出完整依赖、npm 公共下载地址与 integrity 值。以下为本工程使用的全部 npm 包。原许可与通知按安装包保留在 licenses 目录，依赖代码经 npm ci 取得。复制或再分发组件时保留相关许可和声明。

| 名称、版本、来源 | 作者 | 使用及许可 |
|---|---|---|
| [Phaser 3.90.0](https://www.npmjs.com/package/phaser/v/3.90.0) | Richard Davey、Phaser Studio Inc. | 两工程运行时引擎，MIT，见 [phaser.md](licenses/phaser.md) |
| [eventemitter3 5.0.4](https://www.npmjs.com/package/eventemitter3/v/5.0.4) | Arnout Kazemier | Phaser 间接依赖，MIT，见 [eventemitter3.txt](licenses/eventemitter3.txt) |
| [TypeScript 5.9.3](https://www.npmjs.com/package/typescript/v/5.9.3) | Microsoft Corporation | 编译工具，Apache-2.0，见 [typescript.txt](licenses/typescript.txt) 及 [第三方声明](licenses/typescript-notices.txt) |
| [playwright-core 1.66.1](https://www.npmjs.com/package/playwright-core/v/1.66.1) | Microsoft Corporation | 仅成品测试，Apache-2.0，见 [许可](licenses/playwright-core.txt)、[NOTICE](licenses/playwright-core-NOTICE.txt)、[第三方说明](licenses/playwright-core-third-party.txt)。内部打包组件细目及许可随安装包 lib 目录中的 .LICENSE 文件提供 |

本地构建在 dist 中将原版 Phaser 浏览器文件复制为 phaser.js，附带两份运行时 MIT 声明。Node.js 22.22.3、npm 10.9.8 和 Chromium Headless Shell 161.0.8219.4 为外部运行或验证工具，未打包其二进制。分别来自 [Node.js](https://nodejs.org/dist/v22.22.3/)、[npm CLI](https://github.com/npm/cli/tree/v10.9.8)、[Chromium](https://www.chromium.org/) 的工具链，浏览器由 Playwright 安装。上游许可随各自安装包提供。
