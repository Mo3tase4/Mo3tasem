// ريل عرض "ملاسة تسمم الحمل MOREVITA": 120 بدل 180 شيكل. لقطات حقيقية + ترجمة كلمة بكلمة + هوك السعر.
// كل التوقيتات بالثواني على الفيديو المقصوص (public/morevita/main.mp4)، مأخوذة من تفريغ الصوت.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import brandJson from "../brands/aleef.json";
import { brandFont } from "../kit/brand";

const B = brandJson as any;
const C = { green: B.colors.primary as string, gold: B.colors.accent as string, white: "#FFFFFF", deep: "#043d2d", red: "#E23B3B" };
export const TOTAL = 706;
const FPS = 30;
const END = 622 / FPS; // بداية بطاقة الختام

const out = Easing.out(Easing.cubic);
const ramp = (t: number, a: number, d: number, e = out) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

// ---------- الكاميرا: [بداية، نهاية، زوم من، زوم إلى، نقطة الارتكاز x,y بالنسبة] ----------
type Shot = [number, number, number, number, number, number];
const SHOTS: Shot[] = [
  [0, 2.33, 1.0, 1.04, 0, 30],
  [2.33, 4.87, 1.14, 1.18, 0, 22],
  [4.87, 6.78, 1.0, 1.05, 0, 25],
  [6.78, 7.77, 1.14, 1.16, 0, 22],
  [10.97, 12.03, 1.08, 1.14, 0, 14],
  [12.03, 15.0, 1.02, 1.1, 0, 14],
  [15.0, 17.1, 1.14, 1.19, 0, 14],
  [17.1, 19.33, 1.0, 1.05, 30, 25],
  [19.33, 20.8, 1.12, 1.17, 25, 22],
];
const CUT: [number, number] = [7.77, 10.97]; // لقطة المنتج

// ---------- الترجمة ----------
type W = [string, number];
const LINES: { to: number; w: W[] }[] = [
  { to: 1.25, w: [["يسعد", 0.05], ["مساكم", 0.35]] },
  { to: 2.33, w: [["زبايننا", 0.95], ["المحترمين", 1.4]] },
  { to: 4.15, w: [["بما", 2.33], ["إنه", 2.62], ["موسم", 2.87], ["الولادات", 3.14]] },
  { to: 4.86, w: [["بالأغنام", 3.7], ["قرّب", 4.18]] },
  { to: 5.56, w: [["وللوقاية", 4.87]] },
  { to: 6.75, w: [["من", 5.57], ["تسمم", 5.7], ["الحمل", 6.12]] },
  { to: 7.77, w: [["وفّرنا", 6.78], ["لكم", 7.43]] },
  { to: 9.15, w: [["ملاسة", 7.79], ["تسمم", 8.2], ["الحمل", 8.68]] },
  { to: 10.95, w: [["الـ 25", 9.2], ["كيلو", 10.15]] },
  { to: 12.03, w: [["والسعر", 11.05], ["حرق", 11.63]] },
  { to: 15.78, w: [["لحّق", 15.02], ["حالك", 15.43]] },
  { to: 17.1, w: [["لإنه", 15.79], ["الكمية", 16.12], ["محدودة", 16.48]] },
  { to: 17.86, w: [["بتشرفونا", 17.12]] },
  { to: 19.28, w: [["بمركز", 17.87], ["أليف", 18.37], ["البيطري", 18.72]] },
  { to: 20.73, w: [["عزون،", 19.32], ["وسط", 19.89], ["البلد", 20.27]] },
];

// كتابة بدون خلفية: حد غامق رفيع وظل ناعم حتى تنقرأ فوق أي لقطة
const bare = (w: number): React.CSSProperties => ({ WebkitTextStroke: `${w}px rgba(12,16,14,0.92)`, paintOrder: "stroke fill",
  textShadow: "0 6px 22px rgba(0,0,0,0.55)" });

const Captions: React.FC<{ t: number; font: string }> = ({ t, font }) => {
  const i = LINES.findIndex((l) => t >= l.w[0][1] && t < l.to);
  if (i < 0) return null;
  const l = LINES[i];
  let cur = 0;
  l.w.forEach((w, k) => { if (t >= w[1]) cur = k; });
  const p = ramp(t, l.w[0][1], 0.14);
  return (
    <div style={{ position: "absolute", left: 60, right: 120, top: 1262, display: "flex", justifyContent: "center", direction: "rtl" }}>
      <div style={{ display: "flex", gap: 22, opacity: p,
        transform: `translateY(${(1 - p) * 18}px)` }}>
        {l.w.map(([w], k) => (
          <span key={k} style={{ fontFamily: font, fontWeight: 900, fontSize: 88, lineHeight: 1.35, whiteSpace: "nowrap", ...bare(14),
            color: k === cur ? C.gold : C.white }}>{w}</span>
        ))}
      </div>
    </div>
  );
};

// رقم مشطوب
const Struck: React.FC<{ p: number; size: number; font: string; color?: string }> = ({ p, size, font, color = C.white }) => (
  <span style={{ position: "relative", display: "inline-block", fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1, color, direction: "ltr", ...bare(size * 0.09) }}>
    180
    <span style={{ position: "absolute", left: "-7%", top: "52%", height: size * 0.1, width: `${p * 114}%`, background: C.red, borderRadius: 99,
      transform: "rotate(-9deg)", transformOrigin: "left center" }} />
  </span>
);

export const Morevita: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const font = brandFont(B.fonts.heading);
  const shot = SHOTS.find((s) => t >= s[0] - 1e-6 && t < s[1] - 1e-6) ?? SHOTS[SHOTS.length - 1];
  const z = interpolate(t, [shot[0], shot[1]], [shot[2], shot[3]], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // هوك السعر: 120 بتنزل على كلمتها، وبعدها "بدل 180" وبتنشطب
  const PR = 12.1, PE = 15.0;
  const slam = interpolate(t, [PR - 0.07, PR + 0.12, PR + 0.26], [2.1, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pOn = ramp(t, PR - 0.07, 0.12);
  const ring = 0.4 + 0.6 * ramp(t, PR + 0.08, 0.6);
  const pShow = t >= 12.03 && t < PE;

  const hookIn = ramp(t, 0, 0.01);
  const hookOut = 1 - ramp(t, 2.1, 0.22);

  const ST = PE; // ستيكر السعر بالفيديو الثاني
  const st = ramp(t, ST, 0.3, Easing.out(Easing.back(1.4)));

  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      {t < END && (
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${shot[4]}% ${shot[5]}%`,
          filter: pShow ? "blur(5px)" : undefined }}>
          <OffthreadVideo src={staticFile("morevita/main.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      )}

      {/* لقطة المنتج: تقريب على الصناديق وقت ذكر اسمه */}
      <Sequence from={Math.round(CUT[0] * FPS)} durationInFrames={Math.round((CUT[1] - CUT[0]) * FPS)}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(t, CUT, [1.75, 2.15])})`, transformOrigin: "100% 55%" }}>
          <OffthreadVideo src={staticFile("morevita/cut.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      {t >= CUT[0] && t < CUT[1] && (
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.62), rgba(0,0,0,0.5) 32%, rgba(0,0,0,0) 48%)", opacity: ramp(t, CUT[0], 0.25) }} />
      )}
      {t >= 7.9 && t < CUT[1] && (
        <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", direction: "rtl", opacity: ramp(t, 7.9, 0.25),
          transform: `translateY(${(1 - ramp(t, 7.9, 0.35)) * -50}px)` }}>
          <div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 164, lineHeight: 1.15, color: C.gold, direction: "ltr", ...bare(16) }}>MOREVITA</div>
          </div>
          {t >= 9.25 && (
            <div style={{ marginTop: 4, transform: `scale(${ramp(t, 9.25, 0.28, Easing.out(Easing.back(1.6)))})` }}>
              <span style={{ display: "inline-block", color: C.white, fontFamily: font, fontWeight: 900, fontSize: 130, lineHeight: 1.2, ...bare(16) }}>25 كيلو</span>
            </div>
          )}
        </div>
      )}

      {/* هوك البداية */}
      {t < 2.35 && (
        <div style={{ position: "absolute", top: 300, left: 420, width: 580, direction: "rtl", opacity: hookIn * hookOut, textAlign: "center" }}>
          <div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 100, lineHeight: 1.25, color: C.white, ...bare(15) }}>غنمك قرّبت</div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 140, lineHeight: 1.2, color: C.gold, ...bare(17) }}>تولد؟</div>
          </div>
        </div>
      )}

      {/* هوك السعر */}
      {pShow && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${0.5 * pOn})` }}>
          <div style={{ position: "absolute", left: 540 - 900 * ring, top: 700 - 900 * ring, width: 1800 * ring, height: 1800 * ring, borderRadius: "50%",
            border: `${26 * (1 - ring)}px solid ${C.gold}`, opacity: 1 - ring }} />
          <div style={{ position: "absolute", top: 440, left: 0, right: 0, textAlign: "center", opacity: pOn, transform: `scale(${slam * (1 + ramp(t, PR + 0.3, 2.4) * 0.05)})` }}>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 500, lineHeight: 0.98, color: C.gold, letterSpacing: -10, ...bare(24) }}>120</div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 170, lineHeight: 1.15, color: C.white, direction: "rtl", ...bare(20) }}>شيكل</div>
          </div>
          <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", direction: "rtl", opacity: ramp(t, 13.33, 0.15),
            transform: `translateY(${(1 - ramp(t, 13.33, 0.25)) * 60}px)` }}>
            <span style={{ fontFamily: font, fontWeight: 900, fontSize: 110, color: C.white, marginLeft: 30, ...bare(14) }}>بدل</span>
            <Struck p={ramp(t, 14.33, 0.22)} size={200} font={font} />
          </div>
        </AbsoluteFill>
      )}

      {/* ستيكر السعر */}
      {t >= ST && t < 17.1 && (
        <div style={{ position: "absolute", top: 300, left: 510, width: 430, transform: `scale(${st})`, textAlign: "center", direction: "rtl" }}>
          <div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 250, lineHeight: 1, color: C.gold, ...bare(20) }}>120</div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 96, lineHeight: 1.2, color: C.white, ...bare(14) }}>شيكل</div>
            <div style={{ marginTop: 8 }}>
              <span style={{ fontFamily: font, fontWeight: 900, fontSize: 66, color: C.white, marginLeft: 16, ...bare(10) }}>بدل</span>
              <Struck p={1} size={104} font={font} />
            </div>
          </div>
        </div>
      )}

      {/* الموقع */}
      {t >= 19.32 && t < END && (
        <div style={{ position: "absolute", top: 226, right: 100, direction: "rtl", opacity: ramp(t, 19.32, 0.2), transform: `translateY(${(1 - ramp(t, 19.32, 0.3)) * -50}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width="52" height="68" viewBox="0 0 24 32"><path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.4 12 32 12 32s12-11.600 12-20.100C24 5.300 18.600 0 12 0z" fill={C.gold} stroke="#0c100e" strokeWidth="1.6" /><circle cx="12" cy="12" r="4.600" fill="#0c100e" /></svg>
            <span style={{ fontFamily: font, fontWeight: 900, fontSize: 76, lineHeight: 1.3, color: C.white, whiteSpace: "nowrap", ...bare(13) }}>عزون، وسط البلد</span>
          </div>
        </div>
      )}

      <Captions t={t >= END || pShow ? -1 : t} font={font} />

      {/* بطاقة الختام */}
      {t >= END && (
        <AbsoluteFill style={{ backgroundColor: C.green, direction: "rtl", alignItems: "center", textAlign: "center" }}>
          <Img src={staticFile("brands/aleef/logo-white.png")} style={{ width: 400, marginTop: 290, opacity: ramp(t, END, 0.2) }} />
          <div style={{ marginTop: 50, opacity: ramp(t, END + 0.12, 0.25), transform: `translateY(${(1 - ramp(t, END + 0.12, 0.35)) * 40}px)` }}>
            <div style={{ fontFamily: font, fontWeight: 800, fontSize: 62, color: C.white, lineHeight: 1.35 }}>ملاسة تسمم الحمل، 25 كيلو</div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 28, marginTop: 10 }}>
              <span style={{ fontFamily: font, fontWeight: 900, fontSize: 210, color: C.gold, lineHeight: 1.1 }}>120</span>
              <span style={{ fontFamily: font, fontWeight: 900, fontSize: 84, color: C.gold }}>شيكل</span>
            </div>
          </div>
          <div style={{ marginTop: 46, opacity: ramp(t, END + 0.3, 0.25), transform: `translateY(${(1 - ramp(t, END + 0.3, 0.35)) * 40}px)` }}>
            <div style={{ background: C.gold, color: C.green, borderRadius: 99, padding: "10px 56px 22px", fontFamily: font, fontWeight: 900, fontSize: 72, lineHeight: 1.3, direction: "ltr", whiteSpace: "nowrap" }}>+970 568 907 771</div>
            <div style={{ fontFamily: font, fontWeight: 700, fontSize: 50, color: C.white, marginTop: 24 }}>مركز أليف البيطري، عزون</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
