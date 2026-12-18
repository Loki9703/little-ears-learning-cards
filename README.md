# 小耳朵点点乐

[简体中文](README.md) | [English](README.en.md)

面向 1 岁半至 2 岁幼儿的互动认知学习卡。孩子可以点击卡片观看 2D 动画，依次听名称、声音或外形特征，以及柔和的小知识讲解；也可以左右滑动认识下一种事物。

[在线体验](https://little-ears-learning-20260802.mobinkhan48927.chatgpt.site/)

![小耳朵点点乐界面预览](public/og-2d.png)

## 主要功能

- 动物、车辆、水果、恐龙四个主题，共 78 张学习卡
- 名称、声音或特征、小知识三段式语音教学
- Google Animated Noto Emoji、原创恐龙插画与统一的 2D 场景效果
- 点击播放完整教学，左右滑动或使用按钮切换卡片
- 适配手机竖屏，同时支持桌面端与键盘方向键
- 独立声音开关、进度提示和清晰的大尺寸触控区域
- 支持 `prefers-reduced-motion`，为减少动态效果的系统偏好提供降级体验

## 使用方式

1. 在顶部选择“动物”“车辆”“水果”或“恐龙”。
2. 点击卡片，先听名称，再听声音或特征。恐龙主题的 20 张卡各有一段原创模拟叫声。打开「讲解」后，叫声结束会接着播放小故事。
3. 左右滑动卡片，或点击两侧按钮切换内容。
4. 使用右上角声音按钮随时静音或恢复声音。

打开首页就能进入全屏动物园。21 只动物分别在草地、池塘、草原、竹林、水下和天空中活动。小鸟会在树梢上方飞翔，点山林也能让它朝那个方向飞。用顶部的主题按钮切换到车辆、水果或全屏恐龙谷。

在动物园和恐龙谷里，角色会根据屏幕大小确定出场尺寸，移动、点读和表演时保持这个尺寸。点空地让它们走、游或飞过去，点底部的名字让它们靠近并听点读。恐龙也可以直接点读。用「图鉴」任选一只，或左右滑动切换。点「暂停探索」后仍能手动互动。系统开启减少动态效果时，手动触发动作会展示代表性姿势。

点动物可以轮流看四个动作，底部的动作按钮仍然可以直接重播招牌动作。还可以点场景里的物件，比如点彩球让小狗叼回来，点纸箱让小猫藏进去，点花苞让大象浇水。青蛙和蝴蝶会跳到或飞到你选中的荷叶和花朵上。

在「小鸭」池塘里，三只系着不同颜色围巾的小鸭会四处游动。点水面让它们游过去，点荷花让它们排队绕花游。点任意一只小鸭，可以轮流看排队游泳、低头找水草、潜水抓鱼和拍翅戏水。点底部的名字可以把鸭群召集到面前并听点读。

点「拍翅戏水」让三只小鸭一起扇翅膀。点「潜水抓鱼」让一只小鸭钻进水里，叼着小鱼浮上来，再让小鱼跳回池塘。每点一次就换一只小鸭。

「大白鹅」在「小鸭」后面。点白鹅依次看「低头喝水」「回头梳羽」「蝴蝶来了」「曲颈展翅」。蝴蝶落在嘴尖或飞走时，点它就会飞回来。自由探索时，白鹅也会自己喝水、梳羽和展翅。点水面让它游过去，点名字听点读，点「曲颈展翅」可直接看它拍出水花。

## 技术栈

- Next.js 16、React 19、TypeScript
- vinext、Vite、Cloudflare Workers 兼容构建
- Tailwind CSS 4 与项目自定义 CSS 动画
- 21 种动物均使用原创 SVG 插画。小狗和小猫交替迈步、转身，小猫会拨毛线球、伸懒腰和扑蝴蝶。其他动物也有各自的关节动画，例如大象卷鼻喷水、小鱼摆尾吐泡泡。
- GSAP 与 `@gsap/react`（小狗、小猫的球、毛线和蝴蝶道具）
- Lottie Web
- OpenAI Sites 托管配置

## 本地运行

环境要求：Node.js `>=22.13.0`。

```bash
npm install
npm run dev
```

开发服务启动后，根据终端提示打开本地地址。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务 |
| `npm run build` | 生成生产构建 |
| `npm run start` | 启动生产预览服务 |
| `npm run lint` | 运行 ESLint 检查 |
| `npm test` | 构建并运行项目测试 |

## 项目结构

```text
app/
├── page.tsx                    # 学习卡数据与主要交互
├── AnimatedLearningScene.tsx  # 2D 场景和动画编排
├── NotoLottieAnimation.tsx    # Lottie 动画加载器
├── AnimalIllustration.tsx     # 动物动作时钟、关节渲染和静态回退
├── animalMotion.ts            # 21 种动物的步态和表情
├── animals/                   # 动物插画、共用五官及 SVG 关节动画
├── useGsapAnimalTimeline.ts   # 小狗、小猫的 GSAP 道具时间轴
├── globals.css                # 响应式布局与动画样式
└── credits/page.tsx           # 素材来源与许可

public/
├── animations/noto/           # Animated Noto Emoji 动画
├── illustrations/             # 2D 矢量与恐龙插画
└── audio/                     # 名称、效果与知识讲解语音
```

## 增加学习卡

1. 在 `app/page.tsx` 对应分类中增加卡片数据。
2. 将名称语音、声音或特征语音、讲解语音放入 `public/audio/` 对应目录。
3. 在 `app/animals/` 中绘制动物，并在 `AnimalArt.tsx` 中注册。其他系列的插画或 Lottie 动画可放入 `public/illustrations/` 或 `public/animations/noto/`。
4. 在 `app/animalMotion.ts` 中配置动物步态和表情，在 `app/zoo/motion.ts` 中编排栖息地和专属动作，在 `app/zoo/effects.ts` 中绘制道具。恐龙的插画映射和关节参数在 `app/dinosaurMotion.ts` 中，动作和道具在 `app/valley/motion.ts` 和 `app/valley/effects.ts` 中。两个主题共用 `app/valley/Explorer.tsx` 的界面和 `app/valley/stage.ts` 的动画时钟。
5. 在手机竖屏、桌面端和减少动态效果模式下完成测试。

恐龙叫声和嘴型数据已随项目提供。修改配音时，在 `scripts/render-dinosaur-calls.py` 中调整音色或节奏，再从项目根目录执行 `uv run scripts/render-dinosaur-calls.py`。卡片的 `storyStart` 以秒为单位，指向故事录音读完标题后的停顿。

## 部署

项目包含 `.openai/hosting.json`，可发布到 OpenAI Sites。生产构建也兼容项目当前的 vinext/Cloudflare Workers 配置。

## 素材与许可

动物插画为本项目绘制。部分车辆和水果插画来自 [Google Noto Emoji](https://github.com/googlefonts/noto-emoji)，部分动态资源来自 [Google Animated Noto Emoji](https://googlefonts.github.io/noto-emoji-animation/)。挖掘机插画来自 Wikimedia Commons / Openclipart，恐龙插画由 OpenAI 图像生成工具为本项目制作。第三方素材遵循各自的 Apache License 2.0、CC BY 4.0 或 CC0 1.0 许可。详细信息与随附许可文本请查看应用内的“素材来源与许可”页面以及 `public/illustrations/`。
