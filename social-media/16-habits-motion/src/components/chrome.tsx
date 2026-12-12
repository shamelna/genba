import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

const C = theme.colors;

// ---- background: flat deep navy + drifting flat ghost arcs (cairn rings) ---
export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  // flat drifting arcs — keeps ambient luma change above the engagement
  // threshold in the gaps between content beats
  const drift = Math.sin(frame / 42) * 90;
  const drift2 = Math.cos(frame / 57) * 70;
  const drift3 = Math.sin(frame / 66 + 1.7) * 140;
  const arcs: React.CSSProperties = {
    position: "absolute",
    borderRadius: "50%",
    border: `10px solid ${C.light}`,
    opacity: 0.3,
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* flat discs for depth — no gradients, no blur */}
      <div style={{ position: "absolute", width: 900, height: 900,
        borderRadius: "50%", top: -420, left: -320 + drift,
        background: C.bgAlt }} />
      <div style={{ position: "absolute", width: 720, height: 720,
        borderRadius: "50%", bottom: -360 + drift2, right: -280 - drift,
        background: C.panelSoft }} />
      <div style={{ position: "absolute", width: 460, height: 460,
        borderRadius: "50%", bottom: 120, left: -260 + drift3,
        border: `8px solid ${C.light}`, opacity: 0.5 }} />
      {/* ghost arcs — cairn rings */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ ...arcs, width: 1200 - i * 160,
          height: 1200 - i * 160, right: -560 + i * 80 + drift * 0.4,
          top: 380 + i * 80 }} />
      ))}
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background:
      "linear-gradient(180deg, rgba(0,0,0,0.14), transparent 26%, transparent 70%, rgba(0,0,0,0.26))" }} />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise =
    'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'220\' height=\'220\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'2\'/%3E%3C/filter%3E%3Crect width=\'220\' height=\'220\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")';
  return (
    <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise,
      backgroundSize: "220px",
      backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
      opacity: 0.05, mixBlendMode: "overlay" }} />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background:
    "radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.26) 100%)" }} />
);

// ---- motion primitives -----------------------------------------------------
export const Entrance: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [44, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)
        scale(${interpolate(p, [0, 1], [0.94, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
      ...style,
    }}>
      {children}
    </div>
  );
};

export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  style?: React.CSSProperties;
  highlight?: { word: string; color: string };
}> = ({ text, delay = 0, per = 4, style, highlight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.26em",
      justifyContent: "center", ...style }}>
      {text.split(" ").map((word, i) => {
        const p = spring({ frame: frame - delay - i * per, fps,
          config: theme.spring.snappy });
        const hot = highlight &&
          word.replace(/[.,!?'"]/g, "").toUpperCase() ===
            highlight.word.toUpperCase();
        return (
          <span key={i} style={{
            display: "inline-block", opacity: p,
            color: hot ? highlight!.color : undefined,
            transform: `translateY(${interpolate(p, [0, 1], [30, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const Chip: React.FC<{ text: string; delay?: number; gold?: boolean }> =
  ({ text, delay = 0, gold = false }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const p = spring({ frame: frame - delay, fps, config: theme.spring.snappy });
    return (
      <div style={{
        display: "inline-block",
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [0.8, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
        background: gold ? C.amber : C.panel,
        border: gold ? "none" : `2px solid ${C.light}`,
        color: gold ? C.bg : C.text,
        fontFamily: theme.fonts.body,
        fontWeight: 800,
        fontSize: 30,
        letterSpacing: "0.16em",
        padding: "16px 34px",
        borderRadius: 999,
      }}>
        {text}
      </div>
    );
  };

// shared layout: centred column inside the 9:16 safe zone
export const Center: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <AbsoluteFill style={{
    justifyContent: "center",
    alignItems: "center",
    padding: "0 90px",
    textAlign: "center",
    ...style,
  }}>
    {children}
  </AbsoluteFill>
);
