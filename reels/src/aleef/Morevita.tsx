// ريل عرض "ملاسة تسمم الحمل MOREVITA": 120 بدل 180 شيكل. لقطات حقيقية + ترجمة كلمة بكلمة + هوك السعر.
// كل التوقيتات بالثواني على الفيديو المقصوص (public/morevita/main.mp4)، مأخوذة من تفريغ الصوت.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import brandJson from "../brands/aleef.json";
import { brandFont } from "../kit/brand";

const B = brandJson as any;
const C = { green: B.colors.primary as string, gold: B.colors.accent as string, white: "#FFFFFF", deep: "#043d2d", red: "#E23B3B" };
export const TOTAL = 824;
const FPS = 30;
const END = 740 / FPS; // بداية بطاقة الختام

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
  [10.97, 14.37, 1.04, 1.18, 0, 14],
  [14.37, 15.97, 1.2, 1.26, 0, 14],
  [15.97, 18.95, 1.0, 1.05, 0, 14],
  [18.95, 21.03, 1.14, 1.19, 0, 14],
  [21.03, 23.27, 1.0, 1.05, 30, 25],
  [23.27, 24.7, 1.12, 1.17, 25, 22],
];
const CUT: [number, number] = [7.77, 10.97]; // لقطة المنتج

// ---------- الترجمة ----------
type W = [string, number];
const LINES: { to: number; w: W[] }[] = [
  { to: 1.25, w: [["يسعد", 0.05], ["مساكم", 0.35]] },
  { to: 2.33, w: [["زبايننا", 0.95], ["المحترمين", 1.4]] },
  { to: 4.15, w: [["بما", 2.33], ["إنه", 2.62], ["موسم", 2.87], ["الولادات", 3.14]] },
  { to: 4.86, w: [["بالأغنام", 3.7], ["قرّب", 4.18]] },
  { to: 6.75, w: [["وللوقاية", 4.87], ["من", 5.57], ["تسمم", 5.7], ["الحمل", 6.12]] },
  { to: 7.77, w: [["وفّرنا", 6.78], ["لكم", 7.43]] },
  { to: 9.15, w: [["ملاسة", 7.79], ["تسمم", 8.2], ["الحمل", 8.68]] },
  { to: 10.95, w: [["الـ 25", 9.2], ["كيلو", 10.15]] },
  { to: 12.0, w: [["والسعر", 11.05], ["حرق", 11.63]] },
  { to: 13.62, w: [["بدل", 12.03], ["180", 12.45], ["شيكل", 13.2]] },
  { to: 14.3, w: [["بس", 13.63], ["على", 14.17]] },
  { to: 17.2, w: [["120", 16.0], ["شيكل", 16.75]] },
  { to: 18.93, w: [["بدل", 17.23], ["180", 17.55], ["شيكل", 18.2]] },
  { to: 19.72, w: [["لحّق", 18.95], ["حالك", 19.37]] },
  { to: 21.03, w: [["لإنه", 19.72], ["الكمية", 20.05], ["محدودة", 20.4]] },
  { to: 21.8, w: [["بتشرفونا", 21.05]] },
  { to: 23.2, w: [["بمركز", 21.8], ["أليف", 22.3], ["البيطري", 22.65]] },
  { to: 24.66, w: [["عزون،", 23.25], ["وسط", 23.82], ["البلد", 24.2]] },
];

const Captions: React.FC<{ t: number; font: string }> = ({ t, font }) => {
  const i = LINES.findIndex((l) => t >= l.w[0][1] && t < l.to);
  if (i < 0) return null;
  const l = LINES[i];
  let cur = 0;
  l.w.forEach((w, k) => { if (t >= w[1]) cur = k; });
  const p = ramp(t, l.w[0][1], 0.14);
  return (
    <div style={{ position: "absolute", left: 60, right: 120, top: 1262, display: "flex", justifyContent: "center", direction: "rtl" }}>
      <div style={{ background: C.green, borderRadius: 26, padding: "10px 38px 20px", display: "flex", gap: 20, opacity: p,
        transform: `translateY(${(1 - p) * 18}px)` }}>
        {l.w.map(([w], k) => (
          <span key={k} style={{ fontFamily: font, fontWeight: 900, fontSize: 74, lineHeight: 1.35, whiteSpace: "nowrap",
            color: k === cur ? C.gold : C.white }}>{w}</span>
        ))}
      </div>
    </div>
  );
};

// رقم مشطوب
const Struck: React.FC<{ p: number; size: number; font: string; color?: string }> = ({ p, size, font, color = C.white }) => (
  <span style={{ position: "relative", display: "inline-block", fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1, color, direction: "ltr" }}>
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

  // هوك السعر
  const PR = 14.4;
  const slam = interpolate(t, [PR - 0.1, PR + 0.1, PR + 0.24], [2.1, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pOn = ramp(t, PR - 0.1, 0.12);
  const ring = 0.4 + 0.6 * ramp(t, PR + 0.06, 0.6);
  const pShow = t >= 12.0 && t < 15.97;
  const dim = ramp(t, 12.0, 0.35) * 0.42 + ramp(t, PR - 0.1, 0.15) * 0.36;

  const hookIn = ramp(t, 0, 0.01);
  const hookOut = 1 - ramp(t, 2.1, 0.22);

  const ST = 16.0; // ستيكر السعر بالفيديو الثاني
  const st = ramp(t, ST, 0.3, Easing.out(Easing.back(1.4)));

  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      {t < END && (
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${shot[4]}% ${shot[5]}%`,
          filter: pShow && t >= PR - 0.1 ? "blur(9px)" : undefined }}>
          <OffthreadVideo src={staticFile("morevita/main.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      )}

      {/* لقطة المنتج: تقريب على الصناديق وقت ذكر اسمه */}
      <Sequence from={Math.round(CUT[0] * FPS)} durationInFrames={Math.round((CUT[1] - CUT[0]) * FPS)}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(t, CUT, [1.55, 1.78])})`, transformOrigin: "88% 55%" }}>
          <OffthreadVideo src={staticFile("morevita/cut.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      {t >= 7.9 && t < CUT[1] && (
        <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", direction: "rtl", opacity: ramp(t, 7.9, 0.25),
          transform: `translateY(${(1 - ramp(t, 7.9, 0.35)) * -50}px)` }}>
          <div style={{ display: "inline-block", background: C.green, borderRadius: 34, padding: "22px 54px 34px" }}>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.15, color: C.gold, direction: "ltr" }}>MOREVITA</div>
            <div style={{ fontFamily: font, fontWeight: 800, fontSize: 56, lineHeight: 1.35, color: C.white }}>ملاسة للوقاية من تسمم الحمل</div>
          </div>
          {t >= 9.25 && (
            <div style={{ marginTop: 22, transform: `scale(${ramp(t, 9.25, 0.28, Easing.out(Easing.back(1.6)))})` }}>
              <span style={{ display: "inline-block", background: C.gold, color: C.green, fontFamily: font, fontWeight: 900, fontSize: 76, lineHeight: 1.2,
                borderRadius: 99, padding: "4px 50px 16px" }}>25 كيلو</span>
            </div>
          )}
        </div>
      )}

      {/* هوك البداية */}
      {t < 2.35 && (
        <div style={{ position: "absolute", top: 640, left: 440, width: 560, direction: "rtl", opacity: hookIn * hookOut, textAlign: "center" }}>
          <div style={{ background: C.green, borderRadius: 34, padding: "22px 26px 36px" }}>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 92, lineHeight: 1.2, color: C.white }}>غنمك قرّبت</div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 112, lineHeight: 1.2, color: C.gold }}>تولد؟</div>
          </div>
        </div>
      )}

      {/* هوك السعر: 180 مشطوبة، وبعدها 120 بتنزل على كلمتها */}
      {pShow && (
        <AbsoluteFill style={{ backgroundColor: `rgba(4,45,33,${dim})` }}>
          <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", direction: "rtl", opacity: ramp(t, 12.4, 0.18),
            transform: `translateY(${(1 - ramp(t, 12.4, 0.25)) * 40 + (1 - pOn) * 250}px) scale(${1.28 - pOn * 0.48})` }}>
            <span style={{ fontFamily: font, fontWeight: 800, fontSize: 90, color: C.white, marginLeft: 26 }}>بدل</span>
            <Struck p={ramp(t, 13.2, 0.22)} size={210} font={font} />
          </div>
          {t >= PR - 0.1 && (
            <>
              <div style={{ position: "absolute", left: 540 - 900 * ring, top: 810 - 900 * ring, width: 1800 * ring, height: 1800 * ring, borderRadius: "50%",
                border: `${26 * (1 - ring)}px solid ${C.gold}`, opacity: 1 - ring }} />
              <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", opacity: pOn, transform: `scale(${slam * (1 + ramp(t, PR + 0.3, 1.3) * 0.05)})` }}>
                <div style={{ fontFamily: font, fontWeight: 900, fontSize: 500, lineHeight: 0.98, color: C.gold, letterSpacing: -10 }}>120</div>
                <div style={{ display: "inline-block", marginTop: 26, background: C.gold, color: C.green, fontFamily: font, fontWeight: 900, fontSize: 120, lineHeight: 1.15,
                  borderRadius: 99, padding: "0 70px 24px", direction: "rtl" }}>شيكل بس</div>
              </div>
            </>
          )}
        </AbsoluteFill>
      )}

      {/* ستيكر السعر */}
      {t >= ST && t < 21.03 && (
        <div style={{ position: "absolute", top: 300, left: 510, width: 430, transform: `scale(${st}) rotate(-3deg)`, textAlign: "center", direction: "rtl" }}>
          <div style={{ background: C.green, borderRadius: 40, border: `8px solid ${C.gold}`, padding: "20px 20px 30px" }}>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 210, lineHeight: 1, color: C.gold }}>120</div>
            <div style={{ fontFamily: font, fontWeight: 900, fontSize: 72, lineHeight: 1.25, color: C.white }}>شيكل</div>
            <div style={{ opacity: ramp(t, 17.25, 0.2), marginTop: 8 }}>
              <span style={{ fontFamily: font, fontWeight: 800, fontSize: 56, color: C.white, marginLeft: 16 }}>بدل</span>
              <Struck p={ramp(t, 18.1, 0.22)} size={92} font={font} />
            </div>
          </div>
        </div>
      )}

      {/* الموقع */}
      {t >= 23.25 && t < END && (
        <div style={{ position: "absolute", top: 226, right: 100, direction: "rtl", opacity: ramp(t, 23.25, 0.2), transform: `translateY(${(1 - ramp(t, 23.25, 0.3)) * -50}px)` }}>
          <div style={{ background: C.gold, borderRadius: 34, padding: "12px 38px 24px", display: "flex", alignItems: "center", gap: 20 }}>
            <svg width="52" height="68" viewBox="0 0 24 32"><path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.4 12 32 12 32s12-11.600 12-20.100C24 5.300 18.600 0 12 0z" fill={C.green} /><circle cx="12" cy="12" r="4.600" fill={C.gold} /></svg>
            <span style={{ fontFamily: font, fontWeight: 900, fontSize: 60, lineHeight: 1.3, color: C.green, whiteSpace: "nowrap" }}>عزون، وسط البلد</span>
          </div>
        </div>
      )}

      <Captions t={t >= END || (t >= PR - 0.1 && t < 15.97) ? -1 : t} font={font} />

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
