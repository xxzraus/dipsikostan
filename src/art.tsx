import { useId } from "react";

export function Emblem({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="48" fill="#041826" />
      <circle cx="50" cy="50" r="48" fill="none" stroke="#071A26" strokeWidth="2" />
      <circle cx="50" cy="50" r="42.5" fill="none" stroke="#45E0D0" strokeWidth="1.8" strokeDasharray="3 3" />
      <path d="M23 55 C25 43 34 35 49 34 C59 33 66 38 70 45 L82 35 L80 57 L70 49 C64 61 51 66 37 61 C30 59 25 57 23 55 Z" fill="#45E0D0" stroke="#F7FCF5" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M28 56 C34 63 46 66 58 61 C65 58 68 54 70 49 C66 60 54 66 39 62 C34 61 30 59 28 56 Z" fill="#F7FCF5" opacity="0.9" />
      <circle cx="56" cy="46" r="2.6" fill="#041826" />
      <path d="M42 43 L37 27 L45 32 L51 20 L57 32 L65 27 L60 43 Z" fill="#D4FF3F" stroke="#041826" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="42" cy="25" r="2.2" fill="#D4FF3F" stroke="#041826" strokeWidth="1.2" />
      <circle cx="59" cy="23" r="2.2" fill="#D4FF3F" stroke="#041826" strokeWidth="1.2" />
      <path d="M23 71 Q32 75 41 71 M59 73 Q68 76 77 70" fill="none" stroke="#D4FF3F" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Flag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 360 226" role="img" aria-label="Флаг Дипсикостана: тёмно-синяя, бирюзовая и кислотно-лаймовая полосы, в центре кит в короне">
      <rect width="360" height="86" fill="#041826" />
      <rect y="86" width="360" height="66" fill="#45E0D0" />
      <rect y="152" width="360" height="74" fill="#D4FF3F" />
      <path d="M0 86 Q45 73 90 86 T180 86 T270 86 T360 86 V96 H0 Z" fill="#041826" />
      <path d="M0 152 Q45 141 90 152 T180 152 T270 152 T360 152 V162 H0 Z" fill="#45E0D0" />
      <circle cx="180" cy="113" r="50" fill="#041826" stroke="#071A26" strokeWidth="4" />
      <circle cx="180" cy="113" r="43" fill="none" stroke="#D4FF3F" strokeWidth="2.4" strokeDasharray="3 4" />
      <path d="M146 123 C149 103 163 93 181 92 C194 91 204 98 210 108 L227 95 L224 126 L210 114 C202 131 184 138 164 131 C154 128 147 125 146 123 Z" fill="#45E0D0" stroke="#F7FCF5" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M153 124 C161 134 178 138 195 131 C205 127 209 120 211 113 C205 129 188 138 167 132 C160 130 156 127 153 124 Z" fill="#F7FCF5" opacity="0.9" />
      <circle cx="192" cy="109" r="4" fill="#041826" />
      <path d="M169 105 L161 81 L173 89 L183 72 L192 89 L204 81 L197 105 Z" fill="#D4FF3F" stroke="#041826" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="183" cy="70" r="4" fill="#D4FF3F" stroke="#041826" strokeWidth="2" />
      <text x="28" y="60" fill="#D4FF3F" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="38">6</text>
      <text x="305" y="60" fill="#45E0D0" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="38">7</text>
      <text x="28" y="202" fill="#041826" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="22">DS</text>
      <text x="264" y="202" fill="#041826" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="22">24/7</text>
      <rect x="1.5" y="1.5" width="357" height="223" fill="none" stroke="#071A26" strokeWidth="3" />
    </svg>
  );
}

export function WhalePresident({ className }: { className?: string }) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const body = `whale-body-${uid}`;
  const crown = `whale-crown-${uid}`;
  const background = `whale-bg-${uid}`;
  return (
    <svg className={className} viewBox="0 0 560 500" role="img" aria-label="Президент Дипсикостана — синий кит в золотой короне, тёмных очках и бабочке">
      <defs>
        <radialGradient id={background} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#0E607A" />
          <stop offset="100%" stopColor="#041826" />
        </radialGradient>
        <linearGradient id={body} x1="0" y1="0" x2="0.75" y2="1">
          <stop offset="0%" stopColor="#52B6FF" />
          <stop offset="55%" stopColor="#2B7BFF" />
          <stop offset="100%" stopColor="#153DB3" />
        </linearGradient>
        <linearGradient id={crown} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4FF9C" />
          <stop offset="100%" stopColor="#D4FF3F" />
        </linearGradient>
      </defs>
      <circle cx="280" cy="250" r="232" fill={`url(#${background})`} stroke="#071A26" strokeWidth="8" />
      <circle cx="280" cy="250" r="207" fill="none" stroke="#45E0D0" strokeWidth="3" strokeDasharray="5 14" opacity="0.6" />
      <g fill="none" stroke="#45E0D0" strokeWidth="10" strokeLinecap="round" opacity="0.65">
        <path d="M84 188 C105 163 80 140 100 113" />
        <path d="M454 190 C432 165 458 140 438 113" />
      </g>
      <g fill="#D4FF3F">
        <path d="M96 302 l8 17 17 8 -17 8 -8 17 -8 -17 -17 -8 17 -8 z" />
        <path d="M466 280 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5 z" />
        <circle cx="116" cy="368" r="5" opacity="0.75" />
        <circle cx="447" cy="353" r="5" opacity="0.75" />
      </g>

      {/* хвост */}
      <path d="M130 302 C95 282 71 258 53 222 C84 223 108 238 124 258 C113 233 113 204 128 178 C147 203 153 243 145 278 Z" fill={`url(#${body})`} stroke="#071A26" strokeWidth="9" strokeLinejoin="round" />
      {/* тело */}
      <path d="M112 322 C112 232 192 166 298 169 C386 172 448 216 458 286 C465 340 429 389 350 407 C268 426 170 409 128 368 C118 357 112 341 112 322 Z" fill={`url(#${body})`} stroke="#071A26" strokeWidth="10" />
      {/* брюхо */}
      <path d="M137 344 C199 398 338 412 430 348 C423 379 385 407 326 416 C240 429 158 406 137 344 Z" fill="#F7FCF5" opacity="0.92" />
      <g fill="none" stroke="#B8E5FF" strokeWidth="4" strokeLinecap="round" opacity="0.8">
        <path d="M183 363 Q280 399 384 366" />
        <path d="M207 382 Q282 410 360 386" />
      </g>
      {/* плавник */}
      <path d="M230 385 C253 418 295 435 330 433 C312 411 287 394 260 380 Z" fill="#1E63E8" stroke="#071A26" strokeWidth="8" strokeLinejoin="round" />
      {/* глаз и улыбка */}
      <path d="M368 358 Q406 387 447 347" fill="none" stroke="#071A26" strokeWidth="9" strokeLinecap="round" />
      <path d="M407 373 Q421 376 434 365" fill="none" stroke="#F7FCF5" strokeWidth="5" strokeLinecap="round" opacity="0.7" />

      {/* солнечные очки */}
      <g>
        <rect x="276" y="275" width="73" height="45" rx="15" fill="#041826" stroke="#071A26" strokeWidth="7" />
        <rect x="362" y="275" width="73" height="45" rx="15" fill="#041826" stroke="#071A26" strokeWidth="7" />
        <path d="M348 290 Q355 284 362 290" fill="none" stroke="#071A26" strokeWidth="8" />
        <path d="M268 284 L250 269 M445 284 L466 269" fill="none" stroke="#071A26" strokeWidth="8" strokeLinecap="round" />
        <path d="M289 286 L309 286 M375 286 L395 286" stroke="#45E0D0" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      </g>
      {/* румянец */}
      <ellipse cx="292" cy="337" rx="19" ry="11" fill="#FF7FA8" opacity="0.7" />
      <ellipse cx="445" cy="326" rx="15" ry="10" fill="#FF7FA8" opacity="0.6" />
      {/* корона */}
      <g transform="rotate(-8 336 180)">
        <path d="M262 210 L243 125 L291 158 L326 94 L360 158 L410 125 L392 210 Z" fill={`url(#${crown})`} stroke="#071A26" strokeWidth="9" strokeLinejoin="round" />
        <circle cx="243" cy="121" r="12" fill="#D4FF3F" stroke="#071A26" strokeWidth="7" />
        <circle cx="326" cy="89" r="14" fill="#D4FF3F" stroke="#071A26" strokeWidth="7" />
        <circle cx="410" cy="121" r="12" fill="#D4FF3F" stroke="#071A26" strokeWidth="7" />
        <rect x="260" y="198" width="135" height="27" rx="10" fill="#071A26" stroke="#071A26" strokeWidth="6" />
        <circle cx="288" cy="212" r="6" fill="#45E0D0" />
        <circle cx="326" cy="212" r="7" fill="#FF4FA3" />
        <circle cx="365" cy="212" r="6" fill="#D4FF3F" />
      </g>
      {/* бабочка */}
      <g transform="translate(155 366) rotate(-9)">
        <path d="M0 0 L-49 -31 L-49 31 Z" fill="#FF4FA3" stroke="#071A26" strokeWidth="8" strokeLinejoin="round" />
        <path d="M0 0 L49 -31 L49 31 Z" fill="#FF4FA3" stroke="#071A26" strokeWidth="8" strokeLinejoin="round" />
        <circle cx="0" cy="0" r="15" fill="#D4FF3F" stroke="#071A26" strokeWidth="7" />
        <circle cx="-25" cy="-3" r="5" fill="#D4FF3F" />
        <circle cx="25" cy="-3" r="5" fill="#D4FF3F" />
      </g>
      <g transform="translate(230 447)">
        <rect x="-145" y="-20" width="290" height="42" rx="12" fill="#041826" />
        <text x="0" y="11" textAnchor="middle" fill="#D4FF3F" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="25">КИТ · ПРЕЗИДЕНТ · 3.0</text>
      </g>
    </svg>
  );
}

export function SixSevenMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 80" aria-hidden="true">
      <rect x="2" y="2" width="70" height="76" rx="18" fill="#D4FF3F" stroke="#071A26" strokeWidth="4" />
      <rect x="88" y="2" width="70" height="76" rx="18" fill="#FF4FA3" stroke="#071A26" strokeWidth="4" />
      <text x="37" y="57" textAnchor="middle" fill="#071A26" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="42">6</text>
      <text x="123" y="57" textAnchor="middle" fill="#071A26" fontFamily="Rubik Mono One, Arial Black, sans-serif" fontSize="42">7</text>
    </svg>
  );
}
