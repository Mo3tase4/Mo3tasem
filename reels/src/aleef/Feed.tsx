// إعلان المكملات العلفية (ACTIVE GROW للتسمين و ACTIVE LACTO للحليب): 40 ثانية، 16:9، 4K.
// السطلين من صور المنتج الأصلية. ما في ناس ولا كلام؛ التعليق الصوتي بينضاف بعدين.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import brandJson from "../brands/aleef.json";
import { brandFont } from "../kit/brand";

const B = brandJson as any;
const GOLD = B.colors.accent as string;
export const FPS = 25;
export const TOTAL = 40 * FPS;
const W = 3840, H = 2160;
const out = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const ramp = (t: number, a: number, d: number, e = out) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const f = (s: number) => Math.round(s * FPS);
const v = (n: string) => staticFile(`feed/${n}`);

// لقطة: [ملف، بداية، نهاية، زوم من، زوم إلى، مركز x%، y%، نوع الانتقال]
type Shot = [string, number, number, number, number, number, number, ("cut" | "wipe")?];
const SHOTS: Shot[] = [
  ["flock.mp4", 0, 1.5, 1.14, 1.03, 45, 55],
  ["barnA.mp4", 1.5, 3, 1.0, 1.1, 70, 40],
  ["lambs.mp4", 3, 4.5, 1.12, 1.02, 50, 70],
  ["wood.mp4", 4.5, 6, 1.0, 1.09, 40, 55],
  ["grazeB.mp4", 6, 10.5, 1.0, 1.08, 30, 60, "wipe"],
  ["macro_grow.jpg", 10.5, 12, 1.0, 1.1, 45, 40],
  ["grazeA.mp4", 12, 13.5, 1.08, 1.0, 40, 60],
  ["barnB.mp4", 13.5, 15, 1.0, 1.09, 25, 65],
  ["holstein.mp4", 15, 19.5, 1.0, 1.09, 60, 45, "wipe"],
  ["macro_lacto.jpg", 19.5, 21, 1.1, 1.0, 55, 40],
  ["calf.mp4", 21, 22.5, 1.0, 1.08, 45, 45],
  ["lambs2.mp4", 22.5, 24, 1.1, 1.01, 50, 60],
  ["mill.mp4", 24, 27, 1.0, 1.08, 55, 40, "wipe"],
  ["grain.mp4", 27, 30, 1.02, 1.12, 50, 30],
  ["barley.mp4", 30, 33, 1.12, 1.0, 45, 50],
  ["duobg.mp4", 33, 40, 1.0, 1.06, 50, 50, "wipe"],
];

const Clip: React.FC<{ s: Shot }> = ({ s: [src, a, b, z0, z1, x, y, tr] }) => {
  const fr = useCurrentFrame();
  const d = b - a, t = fr / FPS;
  const z = z0 + (z1 - z0) * ramp(t, 0, d + 0.3, Easing.linear);
  const w = tr === "wipe" ? ramp(t, 0, 0.56, io) : 1;
  const op = tr === "wipe" || a === 0 ? 1 : ramp(t, 0, 0.2, Easing.linear);
  const edge = w * 130 - 15; // حافة مائلة
  const st: React.CSSProperties = { width: W, height: H, objectFit: "cover", filter: src.endsWith(".jpg") ? "brightness(1.16) contrast(1.05)" : undefined, transform: `scale(${z})`, transformOrigin: `${x}% ${y}%` };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: op, clipPath: w < 1 ? `polygon(${100 - edge - 15}% 0, 101% 0, 101% 100%, ${100 - edge}% 100%)` : undefined }}>
        {src.endsWith(".jpg") ? <Img src={v(src)} style={st} /> : <OffthreadVideo src={v(src)} style={st} muted />}
        {/* فينييت خفيف موحّد */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,10,6,${src.endsWith(".jpg") ? 0.16 : 0.42}) 100%)` }} />
      </AbsoluteFill>
      {w > 0 && w < 1 && (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <line x1={((100 - edge - 15) / 100) * W} y1={0} x2={((100 - edge) / 100) * W} y2={H} stroke={GOLD} strokeWidth={16} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Line: React.FC<{ t: number; a: number; text: string; size: number; color?: string; font: string }> = ({ t, a, text, size, color = "#fff", font }) => {
  const p = ramp(t, a, 0.5);
  return (
    <div style={{ fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1.36, color, whiteSpace: "nowrap", direction: "rtl", textAlign: "center",
      opacity: p, transform: `translateY(${(1 - p) * 70}px)`, WebkitTextStroke: `${size * 0.045}px rgba(4,16,11,0.55)`, paintOrder: "stroke fill",
      textShadow: "0 10px 46px rgba(0,0,0,0.65), 0 3px 10px rgba(0,0,0,0.5)" }}>{text}</div>
  );
};
const Rule: React.FC<{ t: number; a: number; w?: number }> = ({ t, a, w = 520 }) => (
  <div style={{ height: 12, width: w * ramp(t, a, 0.6), background: GOLD, borderRadius: 6, margin: "26px auto 18px" }} />
);

// لوحة المنتج: بتدخل من طرف الشاشة وبتضل لاصقة فيه
const Hero: React.FC<{ src: string; side: "left" | "right"; font: string; l1: string; l2: string; s1: number; s2: number }> = ({ src, side, font, l1, l2, s1, s2 }) => {
  const t = useCurrentFrame() / FPS;
  const PW = 1500, p = ramp(t, 0.3, 0.7), R = side === "right";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: ramp(t, 0.3, 0.6), background: `linear-gradient(${R ? "270deg" : "90deg"}, rgba(2,20,13,0.72) 30%, rgba(2,20,13,0.5) 70%, rgba(2,20,13,0.28) 100%)` }} />
      <div style={{ position: "absolute", top: 0, [side]: 0, width: PW, height: H, overflow: "hidden", transform: `translateX(${(R ? 1 : -1) * (1 - p) * (PW + 60)}px)`,
        boxShadow: "0 0 120px rgba(0,0,0,0.6)", [R ? "borderLeft" : "borderRight"]: `14px solid ${GOLD}`, boxSizing: "border-box" }}>
        <OffthreadVideo src={v(src)} style={{ position: "absolute", top: 0, [side]: 0, width: PW, height: H }} muted />
      </div>
      <div style={{ position: "absolute", top: 0, height: H, [R ? "left" : "right"]: 0, width: W - PW, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Line t={t} a={0.9} text={l1} size={s1} font={font} />
        <Rule t={t} a={1.15} />
        <Line t={t} a={1.25} text={l2} size={s2} color={GOLD} font={font} />
      </div>
    </AbsoluteFill>
  );
};

const Mix: React.FC<{ font: string }> = ({ font }) => {
  const t = useCurrentFrame() / FPS;
  const up = ramp(t, 3.0, 0.5, io);
  return (
    <AbsoluteFill style={{ opacity: 1 - ramp(t, 8.75, 0.25, Easing.linear) }}>
      <AbsoluteFill style={{ opacity: ramp(t, 0.4, 0.5), background: "radial-gradient(ellipse 62% 58% at 50% 50%, rgba(3,18,12,0.74) 0%, rgba(3,18,12,0.5) 55%, rgba(3,18,12,0.12) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800 - 290 * up }}><Line t={t} a={0.6} text="10 كيلو مكمل" size={430} font={font} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080 }}><Rule t={t} a={3.1} w={900} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150 }}><Line t={t} a={3.35} text="تُخلط مع 10 أطنان علف" size={330} color={GOLD} font={font} /></div>
    </AbsoluteFill>
  );
};

const Final: React.FC<{ font: string }> = ({ font }) => {
  const t = useCurrentFrame() / FPS;
  const p = ramp(t, 0.35, 0.8), CW = 2320, CH = 1500;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,20,13,0.12) 0%, rgba(2,20,13,0.2) 58%, rgba(2,20,13,0.9) 82%, rgba(2,20,13,0.96) 100%)" }} />
      <div style={{ position: "absolute", left: (W - CW) / 2, top: 80, width: CW, height: CH, borderRadius: 48, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 160}px) scale(${0.95 + 0.05 * p})`,
        boxShadow: `0 40px 140px rgba(0,0,0,0.65), 0 0 0 12px ${GOLD}` }}>
        <OffthreadVideo src={v("duo.mp4")} style={{ width: CW, height: CH }} muted />
        <div style={{ position: "absolute", left: CW / 2 - 6, top: 0, width: 12, height: CH, background: GOLD }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1625 }}><Line t={t} a={1.1} text="اختر المكمل المناسب لقطيعك" size={188} font={font} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1870 }}><Line t={t} a={2.6} text="متوفر الآن في مركز أليف البيطري" size={148} color={GOLD} font={font} /></div>
      <Img src={staticFile("brands/aleef/logo-white.png")} style={{ position: "absolute", left: 130, bottom: 90, height: 400, opacity: ramp(t, 2.6, 0.6) }} />
    </AbsoluteFill>
  );
};

export const Feed: React.FC = () => {
  const font = brandFont(B.fonts.heading);
  return (
    <AbsoluteFill style={{ backgroundColor: "#03140d" }}>
      {SHOTS.map((s, i) => {
        const next = SHOTS[i + 1], tail = next ? (next[7] === "wipe" ? 0.6 : 0.24) : 0;
        return <Sequence key={i} from={f(s[1])} durationInFrames={f(s[2] + tail) - f(s[1])} premountFor={5}><Clip s={s} /></Sequence>;
      })}
      <Sequence from={f(6)} durationInFrames={f(4.6)}><Fade d={4.6}><Hero src="hero_grow.mp4" side="right" font={font} l1="مكمل غذائي" l2="للتسمين" s1={300} s2={430} /></Fade></Sequence>
      <Sequence from={f(15)} durationInFrames={f(4.6)}><Fade d={4.6}><Hero src="hero_lacto.mp4" side="left" font={font} l1="مكمل غذائي" l2="لدعم إنتاج الحليب" s1={300} s2={272} /></Fade></Sequence>
      <Sequence from={f(24)} durationInFrames={f(9)}><Mix font={font} /></Sequence>
      <Sequence from={f(33)}><Final font={font} /></Sequence>
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const t = useCurrentFrame() / FPS;
  return <AbsoluteFill style={{ opacity: 1 - ramp(t, d - 0.24, 0.22, Easing.linear) }}>{children}</AbsoluteFill>;
};
