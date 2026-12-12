// SixteenHabits.tsx — the 16 Habits motion graphic with QR enrol CTA.
// Scene boundaries are derived from VO beat timings (gen_voice.py).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import { BgMesh, Grade, Grain, Vignette } from "./components/chrome";
import { Hook, Title, PillarScene, Recap, Cta } from "./scenes/Scenes";
import { PILLAR_BEAT_START, RECAP_BEAT, CTA_BEAT } from "./habits";
import { VO } from "./vo-data";

const C = theme.colors;

const Sfx: React.FC<{ at: number; file: string; volume?: number }> =
  ({ at, file, volume = 0.4 }) => (
    <Sequence from={Math.max(0, Math.round(at))}>
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );

export const SixteenHabits: React.FC = () => {
  const { CUES, BEATS, TOTAL } = VO;

  const hookEnd = CUES[0];
  const titleEnd = CUES[1];

  const pillars = PILLAR_BEAT_START.map((start) => {
    const sceneStart = CUES[start - 1];
    const sceneEnd = CUES[start + 4];
    const relBeats = BEATS.slice(start, start + 5).map((b) => b - sceneStart);
    return { sceneStart, dur: sceneEnd - sceneStart, relBeats };
  });

  const recapStart = CUES[RECAP_BEAT - 1];
  const recapDur = CUES[RECAP_BEAT] - recapStart;
  const ctaStart = CUES[CTA_BEAT - 1];

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BgMesh />

      {/* brand anchors: amber top bar + gold L-shaped corner accents */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0,
        height: 12, background: C.amber, zIndex: 30 }} />
      {([
        { top: 44, left: 44, bw: "6px 0 0 6px" },
        { top: 44, right: 44, bw: "6px 6px 0 0" },
        { bottom: 44, left: 44, bw: "0 0 6px 6px" },
        { bottom: 44, right: 44, bw: "0 6px 6px 0" },
      ] as const).map(({ bw, ...pos }, i) => (
        <div key={i} style={{
          position: "absolute", width: 96, height: 96, ...pos,
          borderStyle: "solid", borderColor: C.amber, borderWidth: bw,
          opacity: 0.85, zIndex: 30,
        }} />
      ))}

      <Sequence from={0} durationInFrames={hookEnd}>
        <Hook />
      </Sequence>
      <Sequence from={hookEnd} durationInFrames={titleEnd - hookEnd}>
        <Title />
      </Sequence>
      {pillars.map((p, i) => (
        <Sequence key={i} from={p.sceneStart} durationInFrames={p.dur}>
          <PillarScene index={i} relBeats={p.relBeats} />
        </Sequence>
      ))}
      <Sequence from={recapStart} durationInFrames={recapDur}>
        <Recap />
      </Sequence>
      {/* CTA holds ~3.7s past VO end so viewers have time to scan */}
      <Sequence from={ctaStart} durationInFrames={TOTAL + 110 - ctaStart}>
        <Cta />
      </Sequence>

      {/* persistent brand watermark — promo mode: brand from frame 1 */}
      <AbsoluteFill style={{ paddingTop: 66, paddingLeft: 64,
        alignItems: "flex-start", justifyContent: "flex-start",
        flexDirection: "row", gap: 16, opacity: 0.55,
        pointerEvents: "none" }}>
        <Img src={staticFile("brand/logo.png")}
          style={{ width: 44, height: 44, objectFit: "contain" }} />
        <div style={{
          fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 26,
          color: C.text, letterSpacing: "0.22em", marginTop: 8,
        }}>
          GENBA IKIGAI
        </div>
      </AbsoluteFill>

      <Grade />
      <Grain />
      <Vignette />

      {/* audio — bed builds to recap, ducks for the CTA line (sell mode) */}
      <Audio src={staticFile("sfx/music.wav")}
        volume={(f) => interpolate(f,
          [ctaStart - 15, ctaStart + 10], [0.15, 0.07],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Audio src={staticFile("sfx/pad.wav")} volume={0.04} />
      {BEATS.map((b, i) => (
        <Sequence key={i} from={b}>
          <Audio src={staticFile(`vo/habits/beat${i}.mp3`)} volume={1} />
        </Sequence>
      ))}

      {/* SFX map: pillar header → ding, habit card land → blip,
          recap fill → tick, QR reveal → ding */}
      <Sfx at={0} file="blip.wav" volume={0.3} />
      <Sfx at={CUES[0] + 2} file="ding.wav" volume={0.4} />
      {pillars.map((p, i) => (
        <React.Fragment key={i}>
          <Sfx at={p.sceneStart + p.relBeats[0] - 2} file="ding.wav"
            volume={0.35} />
          {p.relBeats.slice(1).map((b, j) => (
            <Sfx key={j} at={p.sceneStart + b - 2} file="blip.wav"
              volume={0.3} />
          ))}
        </React.Fragment>
      ))}
      <Sfx at={recapStart + 8} file="tick.wav" volume={0.3} />
      <Sfx at={recapStart + 22} file="tick.wav" volume={0.25} />
      <Sfx at={recapStart + 48} file="ding.wav" volume={0.45} />
      <Sfx at={ctaStart + 8} file="ding.wav" volume={0.5} />
    </AbsoluteFill>
  );
};
