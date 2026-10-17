import React from 'react';
import Glyph from '../Glyph';
import { isQuadrantUnlocked } from '../../data/leaderChallenges';

/**
 * PdcaWheel — four-quadrant PDCA wheel drawn as an inline SVG donut.
 *
 * The donut carries only the habit icon in its inner ring plus the gold
 * progress band outside it. Habit names and the "Plan · n/m" count live
 * OUTSIDE the donut, anchored at each wedge's mid-angle in the open corner
 * space — so long names ("Climbing the Mountain") stay readable.
 *
 * Locked wedges are dimmed and show a lock glyph in place of the icon.
 *
 * Props:
 *   challenge, roleId, answers — for progress + unlock computation
 *   selected    — currently open quadrant id (highlighted)
 *   onSelect(q) — called when an unlocked wedge is clicked
 *   size        — pixel size (default 260; pass smaller for the section card)
 *   interactive — false on the section card (no click/counts, icon-only mini)
 *   progress    — optional precomputed getChallengeProgress result
 */
// Quadrant icons by id, across all series — Plan starts top-left (180→270),
// then clockwise: Do (270→360), Check (0→90), Act (90→180).
const ICONS = {
  hansei: 'eye', humility: 'compass', integrity: 'target', respect: 'heart',
  visualisation: 'gauge', tribe: 'users', mendoumi: 'heart', celebrating: 'award',
  flow: 'trending-up', coach: 'lightbulb', numbers: 'gauge', facts: 'target',
  mountain: 'mountain', engaging: 'users', andon: 'bell', yokoten: 'repeat',
};
const QUADRANT_ANGLES = [[180, 270], [270, 360], [0, 90], [90, 180]];

const CX = 100, CY = 100;
const R_OUTER = 74;   // outer edge of progress band
const R_BAND_IN = 46; // inner edge of progress band = outer edge of label ring
const R_HOLE = 16;    // centre hole
const GAP = 2.5;      // degrees of separation between wedges
const R_LABEL = 88;   // radial anchor for the outside label block

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

// Annular sector between radii rInner..rOuter, angles a0..a1
function annularPath(cx, cy, rInner, rOuter, a0, a1) {
  const [ox0, oy0] = polar(cx, cy, rOuter, a0);
  const [ox1, oy1] = polar(cx, cy, rOuter, a1);
  const [ix0, iy0] = polar(cx, cy, rInner, a1);
  const [ix1, iy1] = polar(cx, cy, rInner, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return (
    `M ${ox0} ${oy0} A ${rOuter} ${rOuter} 0 ${large} 1 ${ox1} ${oy1} ` +
    `L ${ix0} ${iy0} A ${rInner} ${rInner} 0 ${large} 0 ${ix1} ${iy1} Z`
  );
}

// Greedy wrap a habit name into lines of ~13 chars max (2 lines).
function wrapName(name) {
  const words = String(name).split(' ');
  const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length <= 13) lines[lines.length - 1] = (cur + ' ' + w).trim();
    else lines.push(w);
  }
  return lines;
}

export default function PdcaWheel({
  challenge, roleId, answers = {},
  selected, onSelect, size = 260, interactive = true,
  progress,
}) {
  const stages = progress?.stages || {};
  const showLabels = interactive; // mini card wheel stays icon-only

  return (
    <svg
      viewBox="0 0 200 200"
      style={{ width: size, height: size, display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="PDCA wheel"
    >
      {challenge.quadrants.map((quadrant, i) => {
        const s = {
          id: quadrant.id,
          label: quadrant.habit,
          pdca: quadrant.pdca,
          icon: ICONS[quadrant.id] || 'spark',
          start: QUADRANT_ANGLES[i][0],
          end: QUADRANT_ANGLES[i][1],
        };
        const unlocked = roleId
          ? isQuadrantUnlocked(challenge, quadrant, roleId, answers)
          : i === 0;
        const stage = stages[s.id] || { answered: 0, total: 0, complete: false };
        const frac = stage.total > 0 ? stage.answered / stage.total : 0;
        const isSelected = selected === s.id;
        const a0 = s.start + GAP / 2;
        const a1 = s.end - GAP / 2;

        const mid = (a0 + a1) / 2;
        // Icon sits inside the label ring; name/count sit outside the donut.
        const [iconX, iconY] = polar(CX, CY, 31, mid);
        const [labelX, labelY] = polar(CX, CY, R_LABEL, mid);

        const nameColor = unlocked ? '#E8EFF5' : '#4A6478';
        const subColor = unlocked ? '#8BA0B2' : '#3A5062';
        const iconColor = unlocked ? '#FFD559' : '#3A5062';
        const nameLines = wrapName(s.label);

        return (
          <g
            key={s.id}
            onClick={interactive && unlocked && onSelect ? () => onSelect(quadrant) : undefined}
            style={{ cursor: interactive && unlocked ? 'pointer' : 'default' }}
          >
            {/* Label ring (inner zone — always dark) */}
            <path
              d={annularPath(CX, CY, R_HOLE, R_BAND_IN, a0, a1)}
              fill={unlocked ? '#253545' : '#17212C'}
              stroke={isSelected ? '#FFD559' : 'rgba(46,65,86,0.7)'}
              strokeWidth={isSelected ? 1.8 : 1}
            />

            {/* Progress band track */}
            <path
              d={annularPath(CX, CY, R_BAND_IN, R_OUTER, a0, a1)}
              fill={unlocked ? '#16202B' : '#121B24'}
            />
            {/* Progress band fill — grows outward with answers counted */}
            {unlocked && frac > 0 && (
              <path
                d={annularPath(CX, CY, R_BAND_IN, R_BAND_IN + (R_OUTER - R_BAND_IN) * frac, a0, a1)}
                fill="#FFD559"
                opacity={0.92}
              />
            )}
            {/* Thin separator between label ring and band */}
            <path
              d={annularPath(CX, CY, R_BAND_IN, R_BAND_IN + 1.5, a0, a1)}
              fill="rgba(255,213,89,0.35)"
            />

            {/* Quadrant icon (or lock) inside the ring */}
            <g transform={`translate(${iconX - 7}, ${iconY - 7})`}>
              <Glyph name={unlocked ? s.icon : 'lock'} size={14} color={iconColor} />
            </g>

            {/* Outside label block: habit name (≤2 lines) + PDCA stage/count */}
            {showLabels && (
              <g>
                {nameLines.map((line, li) => (
                  <text
                    key={li}
                    x={labelX}
                    y={labelY - (nameLines.length - li) * 9}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={8.5} fontWeight={600} fill={nameColor}
                  >
                    {line}
                  </text>
                ))}
                <text
                  x={labelX} y={labelY + 4}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={6.5} fill={subColor}
                >
                  {roleId ? `${s.pdca} · ${stage.answered}/${stage.total}` : s.pdca}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Centre hole */}
      <circle cx={CX} cy={CY} r={R_HOLE} fill="#1C2B3A" stroke="rgba(46,65,86,0.8)" strokeWidth="1" />
      <text x={CX} y={CY - 1} textAnchor="middle" fontSize={9} fontWeight={700} fill="#FFD559">
        PDCA
      </text>
      <text x={CX} y={CY + 7} textAnchor="middle" fontSize={5.5} fill="#7A9BB0">
        loop
      </text>
    </svg>
  );
}
