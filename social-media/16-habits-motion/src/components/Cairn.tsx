// Cairn.tsx — the Genba Ikigai stacked-stones mark, drawn + stacked in code.
import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

const C = theme.colors;

// stone shapes bottom -> top (rounded pebble silhouettes)
// brand cairn: white stones rising to an amber capstone (see logo-white-amber-capstone)
const STONES: { w: number; h: number; rx: number; fill: string }[] = [
  { w: 460, h: 130, rx: 60, fill: "#475569" },
  { w: 380, h: 116, rx: 54, fill: "#64748B" },
  { w: 300, h: 104, rx: 50, fill: C.gray },
  { w: 212, h: 92, rx: 44, fill: C.water },
  { w: 128, h: 84, rx: 40, fill: C.amber },
];

export const Cairn: React.FC<{
  delay?: number;
  stagger?: number;
  ghost?: boolean;
  scale?: number;
}> = ({ delay = 0, stagger = 7, ghost = false, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breathe = 1 + Math.sin(frame / 26) * 0.012;

  // STONES is bottom -> top: widest sits lowest on screen.
  // top_i = combined height of every stone above it.
  const rows = STONES.map((s, i) => ({
    ...s,
    i,
    top: STONES.slice(i + 1).reduce((a, x) => a + x.h * 0.82, 0),
  }));
  const totalH = rows[0].top + STONES[0].h;

  return (
    <div style={{
      width: 520 * scale, height: totalH * scale + 20,
      position: "relative",
      transform: `scale(${breathe})`,
      opacity: ghost ? 0.16 : 1,
    }}>
      {rows.map((s) => {
        const p = spring({
          frame: frame - delay - s.i * stagger,
          fps,
          config: theme.spring.bouncy,
        });
        const drop = interpolate(p, [0, 1], [-90, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const squash = interpolate(p, [0.85, 1], [0.9, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={s.i} style={{
            position: "absolute",
            top: (s.top - 40) * scale,
            left: ((520 - s.w) / 2) * scale,
            width: s.w * scale,
            height: s.h * scale,
            opacity: p,
            transform: `translateY(${drop * scale}px) scaleY(${squash})`,
            transformOrigin: "bottom center",
          }}>
            <div style={{
              width: "100%", height: "100%",
              borderRadius: s.rx * scale,
              background: s.fill,
              border: `2px solid ${s.i === rows.length - 1 ? C.amber : C.light}`,
            }} />
          </div>
        );
      })}
    </div>
  );
};
