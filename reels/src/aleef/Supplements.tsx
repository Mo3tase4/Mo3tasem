// ريل ACTIVE GROW و ACTIVE LACTO: تصوير وصوت د. معتصم. التوقيت T = وقت التسجيل ناقص 0.38 ثانية.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import brandJson from "../brands/aleef.json";
import { brandFont } from "../kit/brand";

const B = brandJson as any;
const C = { green: B.colors.primary as string, gold: B.colors.accent as string, white: "#FFFFFF" };
export const FPS = 30;
export const TOTAL = Math.round(25.6 * FPS);
const O = 0.38;
const END = 22.5;
const out = Easing.out(Easing.cubic);
const back = Easing.out(Easing.back(1.5));
const ramp = (t: number, a: number, d: number, e = out) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const bare = (w: number): React.CSSProperties => ({ WebkitTextStroke: `${w}px rgba(12,16,14,0.92)`, paintOrder: "stroke fill", textShadow: "0 6px 22px rgba(0,0,0,0.55)" });

// [من، إلى، المصدر، بداية المصدر، زوم من، زوم إلى، x%، y%]
type Shot = [number, number, string, number, number, number, number, number];
const SHOTS: Shot[] = [
  [0, 4.5, "sr.mp4", 0, 1.0, 1.07, 45, 25],
  [4.5, 6.57, "sr.mp4", 14.2, 1.0, 1.05, 50, 30],
  [6.57, 12.77, "sr.mp4", 4.6, 1.0, 1.03, 50, 35],
  [12.77, 15.17, "sr.mp4", 10.8, 1.0, 1.06, 50, 45],
  [15.17, 18.02, "table.jpg", 0, 1.12, 1.24, 42, 48],
  [18.02, 20.22, "use.jpg", 0, 1.5, 1.68, 24, 66],
  [20.22, END, "sr.mp4", 16.7, 1.0, 1.04, 40, 30],
];

// الترجمة: أوقات التسجيل الأصلي (بدون الجمل اللي بتطلع كبيرة فوق)
type W = [string, number];
const LINES: { to: number; w: W[] }[] = [
  { to: 1.68, w: [["بدك", 0.45], ["غنمك", 0.82], ["وعجولك", 1.18]] },
  { to: 2.9, w: [["تسمّن", 1.68], ["أسرع؟", 2.05]] },
  { to: 3.5, w: [["أكتِف", 2.95], ["جرو", 3.2]] },
  { to: 4.92, w: [["بيدعم", 3.5], ["زيادة", 4.06], ["الوزن", 4.46]] },
  { to: 5.9, w: [["وبيحسّن", 4.95], ["تحويل", 5.54]] },
  { to: 6.95, w: [["العلف", 5.9], ["للحم", 6.24]] },
  { to: 8.45, w: [["وعندك", 7.3], ["حلّابات؟", 7.7]] },
  { to: 9.36, w: [["أكتِف", 8.55], ["لاكتو", 8.85]] },
  { to: 10.85, w: [["بيدعم", 9.38], ["زيادة", 9.92], ["الحليب", 10.34]] },
  { to: 11.55, w: [["وجودته", 10.94]] },
  { to: 13.1, w: [["وبيحسّن", 11.56], ["صحة", 12.14], ["الضرع", 12.4]] },
  { to: 14.1, w: [["والثنين", 13.31], ["فيهم", 13.76]] },
  { to: 17.12, w: [["فيتامينات", 15.85], ["ومعادن", 16.62]] },
  { to: 18.3, w: [["وأحماض", 17.14], ["أمينية", 17.58]] },
  { to: 21.72, w: [["موجودين", 20.72], ["بمركز", 21.24]] },
  { to: 22.86, w: [["أليف", 21.72], ["البيطري", 21.98]] },
];
const Captions: React.FC<{ a: number; font: string }> = ({ a, font }) => {
  const l = LINES.find((x) => a >= x.w[0][1] && a < x.to);
  if (!l) return null;
  let cur = 0;
  l.w.forEach((w, k) => { if (a >= w[1]) cur = k; });
  const p = ramp(a, l.w[0][1], 0.14);
  return (
    <div style={{ position: "absolute", left: 60, right: 120, top: 1262, display: "flex", justifyContent: "center", direction: "rtl" }}>
      <div style={{ display: "flex", gap: 22, opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
        {l.w.map(([w], k) => (
          <span key={k} style={{ fontFamily: font, fontWeight: 900, fontSize: 92, lineHeight: 1.35, whiteSpace: "nowrap", ...bare(14), color: k === cur ? C.gold : C.white }}>{w}</span>
        ))}
      </div>
    </div>
  );
};

// كتابة كبيرة بأعلى الشاشة
const Top: React.FC<{ a: number; from: number; to: number; font: string; big: string; small: string; sb?: number; ss?: number; top?: number; smallAt?: number }> =
  ({ a, from, to, font, big, small, sb = 190, ss = 100, top = 250, smallAt }) => {
    if (a < from || a >= to) return null;
    const p = ramp(a, from, 0.28, back), q = ramp(a, smallAt ?? from + 0.12, 0.25), o = 1 - ramp(a, to - 0.15, 0.15);
    return (
      <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", opacity: o }}>
        <div style={{ fontFamily: font, fontWeight: 900, fontSize: sb, lineHeight: 1.12, color: C.gold, direction: "rtl", ...bare(18), transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5) }}>{big}</div>
        <div style={{ fontFamily: font, fontWeight: 900, fontSize: ss, lineHeight: 1.3, color: C.white, direction: "rtl", ...bare(14), opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>{small}</div>
      </div>
    );
  };

export const Supplements: React.FC = () => {
  const t = useCurrentFrame() / FPS, a = t + O;
  const font = brandFont(B.fonts.heading);
  const src = (s: string) => staticFile(`ownfeed/${s}`);
  const dim = Math.max(ramp(a, 14.05, 0.25) * (1 - ramp(a, 18.25, 0.15)), ramp(a, 18.4, 0.2) * (1 - ramp(a, 20.55, 0.1)));
  const e = (d: number) => ({ opacity: ramp(t, END + d, 0.25), transform: `translateY(${(1 - ramp(t, END + d, 0.35)) * 40}px)` });
  return (
    <AbsoluteFill style={{ backgroundColor: "#043d2d" }}>
      {SHOTS.map(([f, to, s, from, z0, z1, x, y], i) => (
        <Sequence key={i} from={Math.round(f * FPS)} durationInFrames={Math.round(to * FPS) - Math.round(f * FPS)}>
          <AbsoluteFill style={{ transform: `scale(${interpolate(t, [f, to], [z0, z1])})`, transformOrigin: `${x}% ${y}%` }}>
            {s.endsWith(".jpg") ? <Img src={src(s)} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "brightness(1.08) contrast(1.05)" }} />
              : <OffthreadVideo src={src(s)} startFrom={Math.round(from * FPS)} muted style={{ width: 1080, height: 1920 }} />}
            {s === "use.jpg" && (
              <div style={{ position: "absolute", left: 128, top: 1106, width: 262, height: 138, borderRadius: 18, border: `7px solid ${C.gold}`, boxShadow: "0 0 24px rgba(0,0,0,0.45)", transform: "rotate(5deg)", opacity: ramp(a, 19.2, 0.25) }} />
            )}
          </AbsoluteFill>
        </Sequence>
      ))}
      <AbsoluteFill style={{ opacity: dim, background: "linear-gradient(rgba(0,0,0,0.66), rgba(0,0,0,0.52) 30%, rgba(0,0,0,0) 46%)" }} />
      <Top a={a} from={2.95} to={4.9} font={font} big="للتسمين" small="غنم، ماعز، عجول" sb={150} ss={80} top={960} />
      <Top a={a} from={8.55} to={10.9} font={font} big="للحليب" small="غنم، ماعز، بقر حلوب" sb={150} ss={80} top={960} />
      <Top a={a} from={14.1} to={18.35} font={font} big="+20" small="عنصر غذائي" sb={340} ss={130} top={210} smallAt={14.84} />
      <Top a={a} from={18.57} to={20.6} font={font} big="1 كيلو" small="على كل طن علف" sb={270} ss={130} top={230} smallAt={19.6} />
      <Captions a={t >= END ? -1 : a} font={font} />
      {t >= END && (
        <AbsoluteFill style={{ backgroundColor: C.green, direction: "rtl", alignItems: "center", textAlign: "center", opacity: ramp(t, END, 0.12) }}>
          <Img src={staticFile("brands/aleef/logo-white.png")} style={{ width: 380, marginTop: 300, ...e(0) }} />
          <div style={{ marginTop: 60, fontFamily: font, fontWeight: 900, color: C.white, fontSize: 74, lineHeight: 1.5, ...e(0.12) }}>
            <div><span style={{ direction: "ltr", unicodeBidi: "isolate" }}>ACTIVE GROW</span> <span style={{ color: C.gold }}>للتسمين</span></div>
            <div><span style={{ direction: "ltr", unicodeBidi: "isolate" }}>ACTIVE LACTO</span> <span style={{ color: C.gold }}>للحليب</span></div>
          </div>
          <div style={{ marginTop: 60, ...e(0.28) }}>
            <div style={{ fontFamily: font, fontWeight: 700, fontSize: 50, color: C.white, marginBottom: 18 }}>للسعر والطلب</div>
            <div style={{ background: C.gold, color: C.green, borderRadius: 99, padding: "10px 56px 22px", fontFamily: font, fontWeight: 900, fontSize: 72, lineHeight: 1.3, direction: "ltr", whiteSpace: "nowrap" }}>+970 568 907 771</div>
            <div style={{ fontFamily: font, fontWeight: 700, fontSize: 50, color: C.white, marginTop: 24 }}>عزون، وسط البلد</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
