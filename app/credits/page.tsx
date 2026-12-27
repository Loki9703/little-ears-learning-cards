import Link from "next/link";

export default function CreditsPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "36px 22px 64px", color: "#493e30", fontFamily: "system-ui, sans-serif", lineHeight: 1.7 }}>
      <Link href="/" style={{ color: "#a86d3d", textDecoration: "none" }}>← 返回学习卡片</Link>
      <h1 style={{ marginBottom: 8 }}>内容来源与说明</h1>
      <p style={{ marginTop: 0, color: "#746657" }}>动物、车辆、水果和恐龙采用统一、易辨认的彩色卡通插画及动画；场景、声音编排和交互效果由本站重新设计。</p>
      <ul style={{ paddingLeft: 22 }}>
        <li style={{ margin: "10px 0" }}>
          动物系列的 21 种动物均为本项目绘制的矢量插画。部分车辆和水果插画来自 <a href="https://github.com/googlefonts/noto-emoji" target="_blank" rel="noreferrer" style={{ color: "#a35d2d" }}>Google Noto Emoji</a>，图像资源使用 Apache License 2.0。
        </li>
        <li style={{ margin: "10px 0" }}>
          大白鹅的叫声节选自美国鱼类及野生动物管理局的公共领域录音 <a href="https://commons.wikimedia.org/wiki/File:Geese_Honking_(loud).ogg" target="_blank" rel="noreferrer" style={{ color: "#a35d2d" }}>Geese Honking (loud)</a>，经剪辑、降噪和音量调整。大白鹅的名称和讲解使用合成语音。
        </li>
        <li style={{ margin: "10px 0" }}>
          部分车辆、水果卡片及消防场景中的火焰使用 <a href="https://googlefonts.github.io/noto-emoji-animation/" target="_blank" rel="noreferrer" style={{ color: "#a35d2d" }}>Google Animated Noto Emoji</a>，动画资源使用 <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer" style={{ color: "#a35d2d" }}>CC BY 4.0</a>。
        </li>
        <li style={{ margin: "10px 0" }}>
          挖掘机插画来自 <a href="https://commons.wikimedia.org/wiki/File:Backhoe.svg" target="_blank" rel="noreferrer" style={{ color: "#a35d2d" }}>Wikimedia Commons / Openclipart</a>，使用 CC0 1.0 公共领域贡献协议。
        </li>
        <li style={{ margin: "10px 0" }}>
          恐龙插画由 OpenAI 图像生成工具为本项目制作，并经过透明背景、网页尺寸和动态场景适配。20 段恐龙叫声由本项目原创合成，供孩子听辨和想象。
        </li>
      </ul>
      <p>许可文本已随插画资源一并保留。本站对第三方插画仅做网页尺寸、布局及交互动画适配。</p>
    </main>
  );
}
