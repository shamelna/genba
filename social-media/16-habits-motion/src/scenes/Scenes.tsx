// Scenes.tsx — hook, title, pillar cascade, recap grid, QR CTA.
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import { Center, Chip, Entrance, WordReveal } from "../components/chrome";
import { Cairn } from "../components/Cairn";
import { PILLARS } from "../habits";

const C = theme.colors;

const useExit = (frames = 10, dy = 0) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame,
    [durationInFrames - frames, durationInFrames - 2], [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = dy
    ? interpolate(frame, [durationInFrames - frames, durationInFrames - 2],
        [0, dy], { easing: theme.ease.in,
          extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  return { o, y };
};

// ---- 1. HOOK ----------------------------------------------------------------
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { o } = useExit();
  // settle-in zoom: whole-frame change inside the hook window (gate: <=2s)
  const zoom = interpolate(frame, [0, 40], [1.12, 1], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // gold glow blooms behind the text then settles — large early change
  const bloom = interpolate(frame, [4, 26, 55], [0, 0.55, 0.22], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bloomScale = interpolate(frame, [4, 55], [0.7, 1.25], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // gold rule draws under the payoff word — big bright element early
  const rule = interpolate(frame, [30, 50], [0, 1], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${zoom})` }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: 1000, height: 1000, borderRadius: "50%",
          background: C.glow,
          opacity: bloom, transform: `scale(${bloomScale})`,
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center",
        transform: "translateY(560px)" }}>
        <Cairn ghost scale={1.5} delay={4} />
      </AbsoluteFill>
      <Center>
        <WordReveal
          text="Most leaders know the tools."
          per={4}
          style={{
            fontFamily: theme.fonts.display, fontWeight: 800,
            fontSize: 92, lineHeight: 1.12, color: C.text,
            letterSpacing: "-0.02em", maxWidth: 900,
          }}
        />
        <WordReveal
          text="Few have the habits."
          delay={34}
          per={5}
          highlight={{ word: "habits", color: C.amber }}
          style={{
            fontFamily: theme.fonts.display, fontWeight: 800,
            fontSize: 92, lineHeight: 1.12, color: C.text,
            letterSpacing: "-0.02em", maxWidth: 900, marginTop: 22,
          }}
        />
        <div style={{
          width: 560 * rule, height: 8, borderRadius: 4,
          background: C.amber, marginTop: 44,
        }} />
      </Center>
    </AbsoluteFill>
  );
};

// ---- 2. TITLE — cairn stacks while the claim lands ---------------------------
export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = spring({ frame: frame - 10, fps, config: theme.spring.smooth });
  const { o } = useExit();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${push})` }}>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center",
        paddingBottom: 330 }}>
        <Cairn delay={14} scale={1.1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 340 }}>
        <Chip text="GENBA IKIGAI" delay={2} gold />
        <div style={{
          fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 148,
          color: C.text, letterSpacing: "-0.03em", lineHeight: 1.04,
          marginTop: 42, opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [60, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
        }}>
          16 HABITS
        </div>
        <div style={{ marginTop: 30 }}>
          <WordReveal text="Four pillars. One system." delay={26} per={5}
            style={{
              fontFamily: theme.fonts.body, fontWeight: 400,
              fontSize: 42, color: C.textSecondary, fontStyle: "italic",
            }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- 3. PILLAR — header + 4 habit cards cascading down a spine ---------------
const CARD_TOP = 640;
const CARD_H = 214;
const CARD_GAP = 32;
const CARD_X = 150;
const CARD_W = 830;

export const PillarScene: React.FC<{
  index: number;
  relBeats: number[];   // [intro, habit0..habit3] relative to scene start
}> = ({ index, relBeats }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pillar = PILLARS[index];
  const { o } = useExit(12, -30);

  const headP = spring({ frame: frame - relBeats[0], fps,
    config: theme.spring.smooth });

  // spine draws ahead of each card — edge-then-node grammar
  const spineX = CARD_X - 34;
  const lastCardAt = relBeats[4];
  const spineLen = interpolate(frame,
    [relBeats[0] + 6, lastCardAt + 12],
    [0, (CARD_H + CARD_GAP) * 3 + CARD_H / 2],
    { easing: theme.ease.out,
      extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // which card is live (its VO beat is playing)
  const live = relBeats.slice(1).reduce(
    (acc, b, i) => (frame >= b ? i : acc), 0);

  // slow push-in across the scene — continuous whole-frame motion
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 2.5s background heartbeat — keeps long beat gaps visibly alive
  const bgKick = Math.exp(-(frame % 75) / 7);

  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${push})` }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: 1250, height: 1250, borderRadius: "50%",
          background: "rgba(245,158,11,0.55)",
          opacity: 0.05 + 0.4 * bgKick,
        }} />
      </AbsoluteFill>
      {/* pillar header */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ opacity: headP,
          transform: `translateY(${interpolate(headP, [0, 1], [50, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          textAlign: "center" }}>
          <Chip text={`PILLAR ${pillar.roman}`} gold />
          <div style={{
            fontFamily: theme.fonts.display, fontWeight: 900,
            fontSize: pillar.title.length > 24 ? 58 : 74,
            color: C.text, letterSpacing: "-0.02em", marginTop: 30,
            maxWidth: 900, lineHeight: 1.08,
          }}>
            {pillar.title}
          </div>
        </div>
      </AbsoluteFill>

      {/* spine */}
      <div style={{
        position: "absolute", left: spineX, top: CARD_TOP + 40,
        width: 4, height: spineLen, borderRadius: 2,
        background: C.amber,
      }} />

      {/* habit cards */}
      {pillar.habits.map((h, i) => {
        const at = relBeats[i + 1];
        const p = spring({ frame: frame - at, fps,
          config: theme.spring.snappy });
        const isLive = i === live && frame >= at;
        const dim = frame < at ? 0 : isLive ? 1 : 0.5;
        const breathe = isLive ? 1 + Math.sin(frame / 18) * 0.014 : 1;
        // live card: glow pulses + a sheen band sweeps every ~2.7s —
        // guarantees a registered motion event between VO beats
        const k = isLive ? Math.exp(-(frame % 75) / 6) : 0;
        const pulse = isLive ? 0.55 + 0.45 * Math.sin(frame / 16) : 0;
        const sheenX = isLive ? ((frame * 1.6) % (CARD_W + 700)) - 350 : -999;
        return (
          <div key={h.n} style={{
            position: "absolute",
            left: CARD_X,
            top: CARD_TOP + i * (CARD_H + CARD_GAP),
            width: CARD_W,
            height: CARD_H,
            opacity: Math.min(p, 1) * dim,
            transform: `translateY(${interpolate(p, [0, 1], [70, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)
              scale(${interpolate(p, [0, 1], [0.92, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp" })
                * breathe + k * 0.04})`,
            transformOrigin: "left center",
            display: "flex", alignItems: "center",
            overflow: "hidden",
            background: isLive ? C.panel : C.panelSoft,
            border: `2px solid ${isLive ? C.amber : C.light}`,
            borderLeft: isLive ? `10px solid ${C.amber}` : `2px solid ${C.light}`,
            borderRadius: 20,
            padding: "0 44px",
            outline: isLive
              ? `${4 + k * 6}px solid rgba(245,158,11,${0.25 + pulse * 0.3})`
              : "none",
            outlineOffset: 6,
          }}>
            {isLive && (
              <div style={{
                position: "absolute", top: 0, bottom: 0, left: sheenX,
                width: 300, transform: "skewX(-18deg)",
                background: "rgba(248,250,252,0.10)",
                pointerEvents: "none",
              }} />
            )}
            <div style={{
              width: 76, height: 76, borderRadius: 18, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: isLive ? C.amber : C.bg,
              border: `2px solid ${isLive ? C.amber : C.light}`,
              fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 34,
              color: isLive ? C.bg : C.gray,
            }}>
              {String(h.n).padStart(2, "0")}
            </div>
            <div style={{ marginLeft: 34 }}>
              <div style={{
                fontFamily: theme.fonts.display, fontWeight: 800,
                fontSize: 40, color: C.text, lineHeight: 1.1,
              }}>
                {h.name}
              </div>
              <div style={{
                fontFamily: theme.fonts.body, fontWeight: 400,
                fontSize: 28, color: C.textSecondary, marginTop: 8, lineHeight: 1.25,
              }}>
                {h.essence}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- 4. RECAP — 4x4 grid fills fast, payoff lands ----------------------------
export const Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { o } = useExit(12);

  const T = 150, G = 24;
  const gridW = 4 * T + 3 * G;                 // 672
  const x0 = (1080 - gridW) / 2;
  const y0 = 470;
  const pillarTint = [C.amber, C.green, C.blue, C.purple];

  const payP = spring({ frame: frame - 48, fps, config: theme.spring.smooth });
  const thinkP = spring({ frame: frame - 62, fps,
    config: theme.spring.snappy });

  // subtle push-in keeps the recap alive during the payoff hold
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgKick = Math.exp(-(frame % 75) / 7);

  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${push})` }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: 1250, height: 1250, borderRadius: "50%",
          background: "rgba(245,158,11,0.55)",
          opacity: 0.05 + 0.4 * bgKick,
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Chip text="THE WHOLE SYSTEM" delay={2} />
      </AbsoluteFill>

      {Array.from({ length: 16 }, (_, i) => {
        const col = Math.floor(i / 4);
        const row = i % 4;
        const p = spring({ frame: frame - 8 - i * 2, fps,
          config: theme.spring.snappy });
        // brightness wave sweeps the filled grid every ~1.7s
        const wave = 0.55 + 0.45 * Math.sin(frame / 11 - i * 0.55);
        // staggered 3s heartbeat ripples across the grid
        const k = Math.exp(-((((frame - i * 4) % 90) + 90) % 90) / 6);
        return (
          <div key={i} style={{
            position: "absolute",
            left: x0 + col * (T + G),
            top: y0 + row * (T + G),
            width: T, height: T,
            opacity: p,
            transform: `scale(${interpolate(p, [0, 1], [0.4, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (1 + k * 0.07)})`,
            background: C.panelSoft,
            border: `2px solid ${C.light}`,
            borderTop: `6px solid ${pillarTint[col]}`,
            outline: `${2 + k * 6}px solid ${pillarTint[col]}${k > 0.4 ? "cc" : "55"}`,
            outlineOffset: 4,
            borderRadius: 18,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 44,
            color: C.text,
          }}>
            {i + 1}
          </div>
        );
      })}

      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center",
        paddingBottom: 420, textAlign: "center" }}>
        <div style={{ opacity: payP,
          transform: `translateY(${interpolate(payP, [0, 1], [40, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 46,
          color: C.textSecondary }}>
          The tools do not deliver.
        </div>
        <div style={{ opacity: thinkP, marginTop: 18,
          transform: `translateY(${interpolate(thinkP, [0, 1], [50, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)
            scale(${interpolate(thinkP, [0, 1], [0.9, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
          fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 76,
          color: C.text, letterSpacing: "-0.02em" }}>
          The <span style={{ color: C.amber }}>thinking</span> does.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- 5. CTA — scan to enrol --------------------------------------------------
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // float + breathe keep the card visibly alive through the scan hold
  const breathe = 1 + Math.sin(frame / 22) * 0.022;
  const float = Math.sin(frame / 30) * 8;

  const qrP = spring({ frame: frame - 8, fps, config: theme.spring.bouncy });
  const ringP = interpolate(frame, [20, 34], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = (frame % 45) / 45;
  const pulse2 = ((frame + 22) % 45) / 45;
  const sheenX = ((frame * 2.2) % 1200) - 320;
  // big pulsing glow + frame-wide sheen — keeps the scan hold visibly alive
  const wideSheen = ((frame * 3.2) % 1900) - 420;
  // 3s heartbeat kick — sharp swell so the hold keeps registering motion
  const kick = Math.exp(-(frame % 90) / 7);
  const glowPulse = 0.18 + 0.55 * kick + 0.15 * (0.5 + 0.5 * Math.sin(frame / 12));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: 1150, height: 1150, borderRadius: "50%",
          background: "rgba(245,158,11,0.5)",
          opacity: glowPulse * 0.55,
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: 0, bottom: 0, left: wideSheen,
          width: 380, transform: "skewX(-16deg)",
          background: "rgba(252,211,77,0.07)",
        }} />
      </AbsoluteFill>
      <Center>
        <Entrance delay={0}>
          <Img src={staticFile("brand/logo.png")}
            style={{ width: 150, height: 150, objectFit: "contain" }} />
        </Entrance>

        <div style={{ marginTop: 34 }}>
          <Chip text="SCAN TO ENROL" delay={6} gold />
        </div>

        <div style={{
          marginTop: 44, position: "relative",
          opacity: qrP,
          transform: `scale(${interpolate(qrP, [0, 1], [0.6, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * breathe + kick * 0.045})
            translateY(${float}px)`,
        }}>
          {/* sonar pulse rings — offset pair for continuous motion */}
          {[pulse, pulse2].map((pu, i) => (
            <div key={i} style={{
              position: "absolute", inset: -26, borderRadius: 44,
              border: `6px solid ${C.amber}`,
              opacity: ringP * (1 - pu) * 0.75,
              transform: `scale(${1 + pu * 0.18})`,
            }} />
          ))}
          <div style={{
            background: C.water, borderRadius: 32, padding: 26,
            border: `4px solid ${C.amber}`,
            outline: "8px solid rgba(245,158,11,0.25)", outlineOffset: 10,
            position: "relative", overflow: "hidden",
          }}>
            <Img src={staticFile("brand/qr.png")}
              style={{ width: 460, height: 460, display: "block" }} />
            <div style={{
              position: "absolute", top: 0, bottom: 0, left: sheenX,
              width: 240, transform: "skewX(-18deg)",
              background: "rgba(15,23,42,0.10)",
              pointerEvents: "none",
            }} />
          </div>
        </div>

        <Entrance delay={20}>
          <div style={{
            fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 62,
            color: C.text, letterSpacing: "-0.01em", marginTop: 50,
          }}>
            Genba Ikigai Foundations
          </div>
        </Entrance>
        <Entrance delay={30}>
          <div style={{
            fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 34,
            color: C.gray, marginTop: 16, letterSpacing: "0.02em",
          }}>
            genba.kaizenacademy.education/course
          </div>
        </Entrance>
      </Center>
    </AbsoluteFill>
  );
};
