import React from 'react';
import {
  Language,
  SeasonalDecorConfig,
  TreeOrnamentId,
} from '../types/barnhem';
import { getTreePalette } from '../utils/seasonalDecor';

interface SeasonalShowcaseSvgProps {
  config: SeasonalDecorConfig;
  className?: string;
  onToggleOrnament?: (ornamentId: TreeOrnamentId) => void;
}

export const ChristmasTreeSvg: React.FC<SeasonalShowcaseSvgProps> = ({
  config,
  className = 'h-48 w-44',
  onToggleOrnament,
}) => {
  const palette = getTreePalette(config.treeStyle);
  const has = (id: TreeOrnamentId) => config.ornaments.includes(id);

  const ornamentInteractiveProps = (id: TreeOrnamentId, label: string) =>
    onToggleOrnament
      ? {
          role: 'button' as const,
          tabIndex: 0,
          'aria-label': label,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onToggleOrnament(id);
          },
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onToggleOrnament(id);
            }
          },
          style: { cursor: 'pointer' },
        }
      : {};

  return (
    <svg
      viewBox="0 0 220 250"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ต้นคริสต์มาสตกแต่งตามเทศกาลของทีม"
    >
      {/* Soft Pastel Floor Shadow on Pink Backdrop */}
      <ellipse cx="110" cy="233" rx="68" ry="10" fill="#F4B6C9" opacity="0.55" />

      {/* Warm Tree Pot & Trunk */}
      <rect x="97" y="188" width="26" height="22" rx="4" fill="#8C584C" />
      <path
        d="M84 205 H136 L130 232 C129 235 126 237 122 237 H98 C94 237 91 235 90 232 L84 205 Z"
        fill={palette.potColor}
        stroke="#7D193D"
        strokeWidth="2"
      />
      <rect
        x="80"
        y="200"
        width="60"
        height="9"
        rx="4.5"
        fill="#FFDCE7"
        stroke="#7D193D"
        strokeWidth="2"
      />

      {/* Bottom Tier */}
      <path
        d="M110 105 L176 190 C179 194 176 199 171 199 H49 C44 199 41 194 44 190 L110 105 Z"
        fill={palette.leafDark}
        stroke="#3D1F2C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Bottom Snow Fringe */}
      <path
        d="M52 195 Q66 184 78 195 Q92 183 110 195 Q128 183 142 195 Q156 184 168 195"
        stroke={palette.snowCap}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.88"
      />

      {/* Middle Tier */}
      <path
        d="M110 66 L160 138 C163 142 160 147 155 147 H65 C60 147 57 142 60 138 L110 66 Z"
        fill={palette.leafMid}
        stroke="#3D1F2C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Middle Snow Fringe */}
      <path
        d="M68 143 Q81 134 94 143 Q110 133 126 143 Q139 134 152 143"
        stroke={palette.snowCap}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.88"
      />

      {/* Top Tier */}
      <path
        d="M110 34 L145 88 C148 92 145 97 140 97 H80 C75 97 72 92 75 88 L110 34 Z"
        fill={palette.leafLight}
        stroke="#3D1F2C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M84 93 Q96 86 110 93 Q124 86 136 93"
        stroke={palette.snowCap}
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Festive Garland Ribbons */}
      <path
        d="M84 82 Q110 96 138 78"
        stroke={palette.garlandColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="1 0"
        opacity="0.9"
      />
      <path
        d="M68 130 Q110 148 152 126"
        stroke={palette.garlandColor}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M52 178 Q110 198 168 174"
        stroke={palette.garlandColor}
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Fairy Lights */}
      {config.lightsOn && (
        <g>
          {[
            { cx: 95, cy: 76, fill: '#FDE047', delay: '0s' },
            { cx: 125, cy: 73, fill: '#FB7185', delay: '0.35s' },
            { cx: 80, cy: 118, fill: '#7DD3FC', delay: '0.7s' },
            { cx: 110, cy: 126, fill: '#FDE047', delay: '0.2s' },
            { cx: 140, cy: 116, fill: '#F472B6', delay: '0.55s' },
            { cx: 64, cy: 168, fill: '#FDE047', delay: '0.4s' },
            { cx: 95, cy: 176, fill: '#FB7185', delay: '0.8s' },
            { cx: 126, cy: 174, fill: '#7DD3FC', delay: '0.15s' },
            { cx: 156, cy: 166, fill: '#FDE047', delay: '0.6s' },
          ].map((bulb, idx) => (
            <g key={idx}>
              <circle cx={bulb.cx} cy={bulb.cy} r="7" fill={bulb.fill} opacity="0.25" />
              <circle
                cx={bulb.cx}
                cy={bulb.cy}
                r="4"
                fill={bulb.fill}
                stroke="#3D1F2C"
                strokeWidth="1.2"
                className="seasonal-twinkle"
                style={{ animationDelay: bulb.delay }}
              />
            </g>
          ))}
        </g>
      )}

      {/* Ornaments (8 customizable slots) */}
      {has('red_ball') && (
        <g {...ornamentInteractiveProps('red_ball', 'ลูกบอลแดง')}>
          <circle cx="88" cy="158" r="8.5" fill="#E11D48" stroke="#3D1F2C" strokeWidth="1.8" />
          <circle cx="85" cy="155" r="2.2" fill="#FFE4E6" />
          <circle cx="132" cy="106" r="7.5" fill="#F43F5E" stroke="#3D1F2C" strokeWidth="1.8" />
          <circle cx="129.5" cy="103.5" r="2" fill="#FFE4E6" />
        </g>
      )}

      {has('pink_bow') && (
        <g {...ornamentInteractiveProps('pink_bow', 'โบว์ชมพู')}>
          <g transform="translate(109, 102)">
            <path d="M0 0 L-10 -6 L-10 6 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.5" />
            <path d="M0 0 L10 -6 L10 6 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="3" fill="#FBCFE8" stroke="#7D193D" strokeWidth="1.5" />
          </g>
          <g transform="translate(142, 162)">
            <path d="M0 0 L-9 -5 L-9 5 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.5" />
            <path d="M0 0 L9 -5 L9 5 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="2.8" fill="#FBCFE8" stroke="#7D193D" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {has('gold_bell') && (
        <g {...ornamentInteractiveProps('gold_bell', 'กระดิ่งทอง')}>
          <g transform="translate(76, 132)">
            <path
              d="M-6 4 C-6 -4 6 -4 6 4 L8 8 H-8 Z"
              fill="#FBBF24"
              stroke="#3D1F2C"
              strokeWidth="1.6"
            />
            <circle cx="0" cy="9.5" r="2" fill="#92400E" />
          </g>
          <g transform="translate(122, 154)">
            <path
              d="M-6 4 C-6 -4 6 -4 6 4 L8 8 H-8 Z"
              fill="#FBBF24"
              stroke="#3D1F2C"
              strokeWidth="1.6"
            />
            <circle cx="0" cy="9.5" r="2" fill="#92400E" />
          </g>
        </g>
      )}

      {has('candy_cane') && (
        <g {...ornamentInteractiveProps('candy_cane', 'แคนดี้เคน')}>
          <g transform="translate(135, 132) rotate(12)">
            <path
              d="M0 14 V0 C0 -5 8 -5 8 0"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M0 14 V0 C0 -5 8 -5 8 0"
              stroke="#E11D48"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="3 3"
            />
          </g>
        </g>
      )}

      {has('gingerbread') && (
        <g {...ornamentInteractiveProps('gingerbread', 'คุกกี้ขิง')} transform="translate(108, 158)">
          <circle cx="0" cy="-5" r="5" fill="#C67D4B" stroke="#3D1F2C" strokeWidth="1.4" />
          <rect x="-5" y="0" width="10" height="9" rx="3" fill="#C67D4B" stroke="#3D1F2C" strokeWidth="1.4" />
          <circle cx="-1.8" cy="-5.5" r="0.9" fill="#FFF" />
          <circle cx="1.8" cy="-5.5" r="0.9" fill="#FFF" />
          <circle cx="0" cy="4.5" r="1.1" fill="#F43F5E" />
        </g>
      )}

      {has('snowman') && (
        <g {...ornamentInteractiveProps('snowman', 'ตุ๊กตาหิมะ')} transform="translate(68, 178)">
          <circle cx="0" cy="4" r="7" fill="#FFFFFF" stroke="#3D1F2C" strokeWidth="1.5" />
          <circle cx="0" cy="-5" r="5" fill="#FFFFFF" stroke="#3D1F2C" strokeWidth="1.5" />
          <circle cx="-1.6" cy="-6" r="0.9" fill="#3D1F2C" />
          <circle cx="1.6" cy="-6" r="0.9" fill="#3D1F2C" />
          <path d="M0 -4 L4 -3.2 L0 -2.4 Z" fill="#F97316" />
          <path d="M-4 -1 H4" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {has('snowflake') && (
        <g {...ornamentInteractiveProps('snowflake', 'เกล็ดหิมะ')} stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round">
          <g transform="translate(110, 62)">
            <line x1="-6" y1="0" x2="6" y2="0" />
            <line x1="0" y1="-6" x2="0" y2="6" />
            <line x1="-4.5" y1="-4.5" x2="4.5" y2="4.5" />
            <line x1="4.5" y1="-4.5" x2="-4.5" y2="4.5" />
          </g>
          <g transform="translate(96, 118)">
            <line x1="-5" y1="0" x2="5" y2="0" />
            <line x1="0" y1="-5" x2="0" y2="5" />
            <line x1="-3.5" y1="-3.5" x2="3.5" y2="3.5" />
            <line x1="3.5" y1="-3.5" x2="-3.5" y2="3.5" />
          </g>
        </g>
      )}

      {/* Gifts Under the Tree */}
      {has('gift_box') && (
        <g {...ornamentInteractiveProps('gift_box', 'กล่องของขวัญใต้ต้น')}>
          {/* Left Pink Gift */}
          <rect
            x="45"
            y="206"
            width="28"
            height="24"
            rx="5"
            fill="#F9A8D4"
            stroke="#7D193D"
            strokeWidth="1.8"
          />
          <rect x="57" y="206" width="4" height="24" fill="#FFFDFD" />
          <rect x="45" y="216" width="28" height="4" fill="#FFFDFD" />
          <path d="M59 206 C55 200 50 202 54 206 M59 206 C63 200 68 202 64 206" stroke="#7D193D" strokeWidth="1.6" />

          {/* Right Mint/Gold Gift */}
          <rect
            x="145"
            y="202"
            width="30"
            height="28"
            rx="5"
            fill="#A7F3D0"
            stroke="#134E4A"
            strokeWidth="1.8"
          />
          <rect x="158" y="202" width="4" height="28" fill="#FB7185" />
          <rect x="145" y="214" width="30" height="4" fill="#FB7185" />
          <path d="M160 202 C156 196 151 198 155 202 M160 202 C164 196 169 198 165 202" stroke="#9F1239" strokeWidth="1.6" />
        </g>
      )}

      {/* Tree Topper */}
      {config.topper === 'star' && (
        <g transform="translate(110, 23)">
          <circle cx="0" cy="0" r="15" fill="#FDE047" opacity="0.28" />
          <path
            d="M0 -13 L3.8 -4.5 L13 -3.5 L6 2.8 L8 12 L0 7.2 L-8 12 L-6 2.8 L-13 -3.5 L-3.8 -4.5 Z"
            fill="#FACC15"
            stroke="#78350F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      )}
      {config.topper === 'ribbon' && (
        <g transform="translate(110, 26)">
          <path d="M0 0 L-15 -10 L-15 8 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M0 0 L15 -10 L15 8 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-3 2 L-9 16 M3 2 L9 16" stroke="#EC4899" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="0" cy="0" r="4.5" fill="#FCE7F3" stroke="#7D193D" strokeWidth="1.8" />
        </g>
      )}
      {config.topper === 'heart' && (
        <g transform="translate(110, 25)">
          <circle cx="0" cy="0" r="14" fill="#FBCFE8" opacity="0.4" />
          <path
            d="M0 10 C-10 3 -14 -4 -9 -9 C-5 -13 0 -9 0 -5 C0 -9 5 -13 9 -9 C14 -4 10 3 0 10 Z"
            fill="#FB7185"
            stroke="#7D193D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      )}
      {config.topper === 'crown' && (
        <g transform="translate(110, 25)">
          <path
            d="M-12 7 L-14 -6 L-5 0 L0 -10 L5 0 L14 -6 L12 7 Z"
            fill="#FDE047"
            stroke="#78350F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="-10" r="2.2" fill="#EC4899" />
          <circle cx="-14" cy="-6" r="2" fill="#EC4899" />
          <circle cx="14" cy="-6" r="2" fill="#EC4899" />
        </g>
      )}
    </svg>
  );
};

export const FestivalShowcaseSvg: React.FC<SeasonalShowcaseSvgProps> = ({
  config,
  className = 'h-48 w-44',
  onToggleOrnament,
}) => {
  if (config.festival === 'christmas') {
    return (
      <ChristmasTreeSvg
        config={config}
        className={className}
        onToggleOrnament={onToggleOrnament}
      />
    );
  }

  if (config.festival === 'newyear') {
    return (
      <svg viewBox="0 0 220 220" className={className} fill="none" aria-label="ตกแต่งเทศกาลปีใหม่">
        <ellipse cx="110" cy="196" rx="64" ry="10" fill="#F4B6C9" opacity="0.5" />
        {/* Sparkles & Fireworks */}
        <g stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" className="seasonal-twinkle">
          <line x1="56" y1="48" x2="56" y2="26" />
          <line x1="45" y1="37" x2="67" y2="37" />
          <line x1="48" y1="29" x2="64" y2="45" />
          <line x1="64" y1="29" x2="48" y2="45" />
        </g>
        <g stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" className="seasonal-twinkle" style={{ animationDelay: '0.5s' }}>
          <line x1="164" y1="58" x2="164" y2="38" />
          <line x1="154" y1="48" x2="174" y2="48" />
        </g>
        {/* Festive 2027 Arch Card */}
        <rect x="42" y="76" width="136" height="92" rx="24" fill="#FFF7FB" stroke="#EC82A5" strokeWidth="2.5" />
        <path d="M48 92 Q110 112 172 92" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 6" />
        <text x="110" y="128" textAnchor="middle" fill="#7D193D" fontSize="28" fontWeight="800">
          2027
        </text>
        <text x="110" y="152" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="700">
          HAPPY NEW YEAR
        </text>
        {/* Gifts */}
        <rect x="64" y="160" width="32" height="28" rx="6" fill="#F9A8D4" stroke="#7D193D" strokeWidth="2" />
        <rect x="78" y="160" width="4" height="28" fill="#FFF" />
        <rect x="124" y="156" width="34" height="32" rx="6" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
        <rect x="139" y="156" width="4" height="32" fill="#EC4899" />
      </svg>
    );
  }

  if (config.festival === 'valentine') {
    return (
      <svg viewBox="0 0 220 220" className={className} fill="none" aria-label="ตกแต่งเทศกาลวาเลนไทน์">
        <ellipse cx="110" cy="196" rx="64" ry="10" fill="#F4B6C9" opacity="0.55" />
        {/* Blooming Heart Bouquet */}
        <path
          d="M110 176 C68 144 46 116 46 88 C46 66 64 52 84 52 C97 52 106 60 110 70 C114 60 123 52 136 52 C156 52 174 66 174 88 C174 116 152 144 110 176 Z"
          fill="#FB7185"
          stroke="#7D193D"
          strokeWidth="2.5"
        />
        <path
          d="M110 156 C82 134 66 112 66 92 C66 78 76 68 90 68 C99 68 106 74 110 82 C114 74 121 68 130 68 C144 68 154 78 154 92 C154 112 138 134 110 156 Z"
          fill="#FBCFE8"
        />
        <circle cx="52" cy="48" r="7" fill="#F472B6" className="seasonal-twinkle" />
        <circle cx="168" cy="48" r="7" fill="#FDE047" className="seasonal-twinkle" style={{ animationDelay: '0.4s' }} />
        <rect x="64" y="168" width="92" height="22" rx="11" fill="#FFF2F6" stroke="#EC82A5" strokeWidth="2" />
        <text x="110" y="183" textAnchor="middle" fill="#7D193D" fontSize="11" fontWeight="700">
          LOVE &amp; CARE
        </text>
      </svg>
    );
  }

  if (config.festival === 'songkran') {
    return (
      <svg viewBox="0 0 220 220" className={className} fill="none" aria-label="ตกแต่งเทศกาลสงกรานต์">
        <ellipse cx="110" cy="196" rx="64" ry="10" fill="#F4B6C9" opacity="0.45" />
        {/* Water Droplets */}
        <path d="M56 56 C56 44 66 34 66 34 C66 34 76 44 76 56 C76 62 71.5 67 66 67 C60.5 67 56 62 56 56 Z" fill="#7DD3FC" stroke="#0369A1" strokeWidth="2" />
        <path d="M148 48 C148 38 156 30 156 30 C156 30 164 38 164 48 C164 53 160.5 57 156 57 C151.5 57 148 53 148 48 Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
        {/* Thai Silver Bowl with Jasmine Garland */}
        <path d="M52 118 H168 C165 156 142 178 110 178 C78 178 55 156 52 118 Z" fill="#E0F2FE" stroke="#1E4460" strokeWidth="2.4" />
        <ellipse cx="110" cy="118" rx="58" ry="12" fill="#BAE6FD" stroke="#1E4460" strokeWidth="2" />
        {/* Marigold & Jasmine Garland */}
        <circle cx="84" cy="112" r="9" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
        <circle cx="110" cy="108" r="10" fill="#FFFDFD" stroke="#EC82A5" strokeWidth="1.8" />
        <circle cx="136" cy="112" r="9" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
        <circle cx="110" cy="108" r="3.5" fill="#F472B6" />
      </svg>
    );
  }

  if (config.festival === 'loykrathong') {
    return (
      <svg viewBox="0 0 220 220" className={className} fill="none" aria-label="ตกแต่งเทศกาลลอยกระทง">
        {/* Full Moon & Stars */}
        <circle cx="162" cy="48" r="20" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
        <ellipse cx="110" cy="186" rx="74" ry="14" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
        {/* Pink Lotus Krathong */}
        <path d="M56 156 Q70 118 86 154 Q98 106 110 152 Q122 106 134 154 Q150 118 164 156 Z" fill="#F472B6" stroke="#7D193D" strokeWidth="2" />
        <rect x="62" y="154" width="96" height="20" rx="8" fill="#86EFAC" stroke="#14532D" strokeWidth="2" />
        {/* Candle & Flame */}
        <rect x="106" y="114" width="8" height="32" rx="3" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
        <path d="M110 92 C116 102 115 112 110 114 C105 112 104 102 110 92 Z" fill="#FB923C" className="seasonal-twinkle" />
      </svg>
    );
  }

  return null;
};

interface PinkSnowfallOverlayProps {
  enabled: boolean;
  festival: SeasonalDecorConfig['festival'];
}

const SNOWFLAKE_PARTICLES = [
  { left: '6%', delay: '0s', duration: '11s', size: 14, char: '❄' },
  { left: '16%', delay: '2.5s', duration: '14s', size: 11, char: '✦' },
  { left: '28%', delay: '1.2s', duration: '12.5s', size: 15, char: '❄' },
  { left: '42%', delay: '4.1s', duration: '15s', size: 12, char: '❄' },
  { left: '57%', delay: '0.8s', duration: '13s', size: 13, char: '✦' },
  { left: '71%', delay: '3.2s', duration: '11.5s', size: 15, char: '❄' },
  { left: '84%', delay: '1.8s', duration: '14.5s', size: 12, char: '❄' },
  { left: '93%', delay: '5.0s', duration: '12s', size: 14, char: '✦' },
];

export const PinkSnowfallOverlay: React.FC<PinkSnowfallOverlayProps> = ({ enabled, festival }) => {
  if (!enabled || festival === 'none') return null;

  const glyphOverride =
    festival === 'valentine'
      ? '♡'
      : festival === 'songkran'
        ? '💧'
        : festival === 'loykrathong'
          ? '✨'
          : festival === 'newyear'
            ? '✦'
            : undefined;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {SNOWFLAKE_PARTICLES.map((p, i) => (
        <span
          key={i}
          className="seasonal-snowflake absolute -top-6 select-none font-bold text-[#E66B97]/45"
          style={{
            left: p.left,
            fontSize: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          {glyphOverride || p.char}
        </span>
      ))}
    </div>
  );
};

export function getQuickSeasonHintLabel(lang: Language, festival: SeasonalDecorConfig['festival']): string {
  if (lang === 'en') {
    if (festival === 'christmas') return 'Decorate Tree';
    if (festival === 'none') return 'Seasonal Decor';
    return 'Festival Decor';
  }
  if (festival === 'christmas') return 'แต่งต้นคริสต์มาส';
  if (festival === 'none') return 'ตกแต่งเทศกาล';
  return 'เปลี่ยนตกแต่งเทศกาล';
}
