"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

const palette = [
  ["#253c34", "#486153", "#adc297", "#ccae72"],
  ["#553221", "#99582b", "#e5a354", "#ede0a6"],
  ["#443033", "#77474c", "#c58b78", "#d6ad86"],
  ["#2d3d3c", "#577572", "#a1aca1", "#c8b786"],
];
function Bottle({
  x,
  y,
  h,
  w = 8,
  t = 0,
}: {
  x: number;
  y: number;
  h: number;
  w?: number;
  t?: number;
}) {
  const [dark, mid, shine, label] = palette[t % 4],
    neck = Math.max(2, Math.floor(w / 3)),
    l = Math.floor((w - neck) / 2);
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <path
        fill={dark}
        d={`M${l} 0h${neck}v4h1v3h2v2h${w - l - neck - 3}v${h - 9}H0V9h1V7h2V4h${l - 3}z`}
      />
      <rect x={l} width={neck} height="2" fill="#b29b64" />
      <rect x="1" y="9" width={w - 3} height={h - 10} fill={mid} />
      <rect x="2" y="10" width="1" height={h - 12} fill={shine} />
      <rect
        x="1"
        y={Math.floor(h * 0.62)}
        width={w - 2}
        height={Math.max(2, Math.floor(h * 0.2))}
        fill={label}
      />
      <rect
        x="3"
        y={Math.floor(h * 0.62) + 1}
        width={Math.max(1, w - 6)}
        height="1"
        fill={dark}
      />
    </g>
  );
}
function Glass({
  x,
  filled,
  serve,
}: {
  x: number;
  filled: boolean;
  serve: boolean;
}) {
  return (
    <g transform={`translate(${x} 131)`}>
      <motion.g
        initial={false}
        animate={{ x: serve ? [0, 209 - x, 209 - x, 0] : 0 }}
        transition={{ duration: 0.96, times: [0, 0.19, 0.56, 1], ease: "easeOut" }}
      >
        <path fill="#211b18" d="M0 0h14v3h-1v6h-1v5H2V9H1V3H0z" />
        <path fill="#afafa0" d="M1 1h12v2h-1v6h-1v4H3V9H2V3H1z" />
        <path fill="#4b4740" d="M3 3h8v5h-1v3H4V8H3z" />
        {filled && (
          <motion.path
            initial={serve ? { scaleY: 0 } : false}
            animate={{ scaleY: 1 }}
            style={{ originY: 1 }}
            transition={{ duration: 0.25, delay: serve ? 0.22 : 0 }}
            fill="#eeaa47"
            d="M3 6h8v2h-1v3H4V8H3z"
          />
        )}
        <path fill="#ead8af" d="M1 1h12v1H1zm2 3h1v4H3zm1 8h7v1H4z" />
      </motion.g>
    </g>
  );
}
export function Bar({
  shots,
  animateShot = false,
}: {
  shots: number;
  animateShot?: boolean;
}) {
  const uid = useId().replace(/:/g, ""),
    reduced = useReducedMotion(),
    pouring = animateShot && !reduced;
  const tile = uid + "brick",
    light = uid + "light";
  const bottles = [
    [7, 53, 24, 8, 1],
    [18, 53, 19, 7, 0],
    [28, 53, 26, 10, 3],
    [42, 53, 18, 8, 2],
    [54, 53, 23, 7, 1],
    [66, 53, 17, 9, 0],
    [78, 53, 25, 6, 0],
    [88, 53, 20, 9, 1],
    [9, 88, 22, 8, 0],
    [21, 88, 28, 9, 1],
    [34, 88, 19, 7, 2],
    [45, 88, 23, 10, 3],
    [60, 88, 25, 8, 0],
    [73, 88, 20, 8, 1],
    [85, 88, 22, 10, 2],
    [265, 81, 22, 8, 1],
    [277, 81, 28, 9, 0],
    [289, 81, 20, 10, 3],
    [302, 81, 24, 8, 1],
  ];
  return (
    <figure className="scene">
      <svg
        className="room"
        role="img"
        aria-label={`A student bartender in a green apron behind six glasses. ${shots} filled.`}
        viewBox="0 0 320 158"
        shapeRendering="crispEdges"
      >
        <defs>
          <pattern
            id={tile}
            width="39"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <rect width="39" height="15" fill="#362822" />
            <path
              d="M0 0h39v1H0zm0 7h39v1H0zm9-6h1v6H9zm21 7h1v7h-1z"
              fill="#2a211e"
            />
            <path d="M1 2h6v1H1zm12 7h10v1H13z" fill="#423029" />
          </pattern>
          <radialGradient id={light}>
            <stop stopColor="#e4a247" stopOpacity=".3" />
            <stop offset="1" stopColor="#e4a247" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="158" fill={`url(#${tile})`} />
        <ellipse cx="141" cy="61" rx="78" ry="60" fill={`url(#${light})`} />
        <path fill="#211e1b" d="M0 13h103v80H0zm258 29h62v57h-62z" />
        <path
          fill="#463a2b"
          d="M1 15h98v36H1zm0 46h98v25H1zm262-28h58v46h-58z"
        />
        <path
          fill="#353526"
          d="M4 17h92v32H4zm0 45h92v22H4zm260-26h56v41h-56z"
        />
        {bottles.map(([x, y, h, w, t]) => (
          <Bottle key={x + "-" + y} {...{ x, y, h, w, t }} />
        ))}
        {[53, 89].map((y) => (
          <g key={y}>
            <path d={`M0 ${y}h104v3H0z`} fill="#94704d" />
            <path d={`M0 ${y + 3}h102v4H0z`} fill="#513823" />
            <path d={`M0 ${y + 7}h99v2H0z`} fill="#241b18" />
          </g>
        ))}
        <path fill="#89613d" d="M258 82h62v3h-62z" />
        <path fill="#4c3527" d="M258 85h62v4h-62z" />
        <path fill="#231f1b" d="M192 12h60v78h-60z" />
        <path fill="#74583e" d="M194 14h56v74h-56z" />
        <path fill="#1c292c" d="M197 17h50v67h-50z" />
        <path
          fill="#303d41"
          d="M197 55h6V43h4v-9h4v24h4V47h5v10h5V31h5v-6h2v6h3v18h5v-9h7v44h-50z"
        />
        <path
          fill="#1a2427"
          d="M197 66h5v-8h8v9h4V55h8v13h4v-9h7v5h4V51h7v12h3v21h-50z"
        />
        {[
          [200, 70],
          [205, 49],
          [216, 61],
          [220, 74],
          [227, 41],
          [231, 46],
          [239, 57],
          [243, 68],
          [207, 72],
          [228, 64],
        ].map(([x, y], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="2"
            height="2"
            fill={i % 2 ? "#af935c" : "#c99e59"}
          />
        ))}
        <path fill="#65513b" d="M220 15h3v70h-3zM196 48h52v3h-52z" />
        <path fill="#38271e" d="M189 86h66v4h-66z" />
        <path fill="#302318" d="M119 0h2v22h-2zm161 0h2v13h-2z" />
        <path fill="#675031" d="M111 27h3v-5h3v-3h6v3h4v5h3v3h-19z" />
        <path fill="#bc8848" d="M108 29h25v3h-25z" />
        <path fill="#ffdb91" d="M111 32h19v2h-19zM116 34h9v2h-9z" />
        <path fill="#544435" d="M275 16h3v-4h6v4h3v3h3v2h-18v-2h3z" />
        <path fill="#ecc486" d="M273 21h16v2h-16z" />
        <path fill="#332720" d="M0 113h320v12H0z" />
        <path fill="#7d5d42" d="M0 112h320v2H0z" />
        <g transform="translate(147 44)">
          <path
            fill="#1e201c"
            d="M9 32h26v6h8v5h6v9h6v27H-17V61h3V49h6v-6h10v-6h7z"
          />
          <path
            fill="#5d6a57"
            d="M5 38h8v4h17v-5h9v5h6v6h4v29h-59V52h4v-7h8z"
          />
          <path
            fill="#82907a"
            d="M3 42h4v5h-7v6h-6v8h-3v-9h3v-6h9zm31-3h4v5h5v4h-7z"
          />
          <path fill="#364b40" d="M6 43h6v5h16v-5h5v13h5v22H1V56h5z" />
          <path fill="#8f865e" d="M7 43h3v15H7zm23 0h3v15h-3z" />
          <path fill="#526453" d="M10 58h21v1H10zm4 7h14v7H14z" />
          <path fill="#9b8359" d="M15 65h12v2H15z" />
          <path fill="#7f563a" d="M14 28h13v12H14z" />
          <path fill="#bf8458" d="M17 31h9v8h-9z" />
          <path fill="#302421" d="M7 10h28v15h-3v5h-4v4H16v-3h-5v-6H7z" />
          <path fill="#d49b6c" d="M9 12h22v13h-3v5H17v-2h-4v-7H9z" />
          <path fill="#e7b382" d="M13 14h15v4h-5v8h-6v-4h-4zM9 17h3v5H9z" />
          <path fill="#a77051" d="M25 19h3v5h-4v-2h1zm-7 7h8v2h-8z" />
          <path
            fill="#242523"
            d="M4 8h3V3h5V0h14v2h7v3h4v10h-4v5h-3v-7h-4v-3h-4v4h-8v-2h-3v6H7v-5H4z"
          />
          <path fill="#4d4338" d="M9 5h5V3h9v2h-7v2H9zm15-1h6v2h3v2h-5V6h-4z" />
          <path fill="#392b26" d="M15 17h5v2h-5zm11 0h4v2h-4z" />
          <path fill="#362923" d="M17 19h2v2h-2zm10 0h2v2h-2z" />
          <path fill="#46584b" d="M-13 58h10v10h10v9H-9v-4h-4zm51-6h8v13h-7z" />
          <path fill="#c79163" d="M-4 68H9v3h4v4H-4z" />
        </g>
        <motion.g
          key={"arm" + shots}
          initial={false}
          animate={{ rotate: pouring ? [0, 76, 76, 0] : 0 }}
          transition={{ duration: 0.65, times: [0, 0.25, 0.73, 1] }}
          style={{ transformOrigin: "188px 100px" }}
        >
          <path fill="#526653" d="M187 93h9v7h7v6h-12v-4h-4z" />
          <path fill="#d8a471" d="M198 98h8v-4h5v8h-5v3h-8z" />
          <g transform="translate(206 77) rotate(18)">
            <Bottle x={0} y={26} w={9} h={25} t={1} />
          </g>
        </motion.g>
        <path fill="#805636" d="M0 119h320v4H0z" />
        <path fill="#b57d49" d="M0 123h320v2H0z" />
        <path fill="#68432e" d="M0 125h320v19H0z" />
        {[
          [4, 129, 42],
          [60, 127, 49],
          [121, 131, 22],
          [176, 128, 34],
          [235, 134, 49],
          [13, 140, 69],
          [91, 137, 35],
          [259, 126, 35],
          [164, 141, 52],
          [282, 139, 32],
        ].map(([x, y, w]) => (
          <rect key={x} x={x} y={y} width={w} height="1" fill="#855a3a" />
        ))}
        <path fill="#b68250" d="M0 144h320v3H0z" />
        <path fill="#8f603e" d="M0 147h320v4H0z" />
        <path fill="#443023" d="M0 151h320v7H0z" />
        {Array.from({ length: 6 }, (_, i) => (
          <Glass
            key={i}
            x={29 + i * 40}
            filled={i < shots}
            serve={!!pouring && i === shots - 1}
          />
        ))}
        {pouring && shots > 0 && (
          <motion.path
            key={shots}
            d="M215 115v5h1v16"
            fill="none"
            stroke="#e9aa52"
            strokeWidth="1.4"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: [0, 1, 1], opacity: [0, 1, 0] }}
            transition={{ duration: 0.32, delay: 0.16 }}
          />
        )}
      </svg>
      <figcaption>
        <span>
          <i className="lampDot" />{" "}
          {shots === 0
            ? "Glasses ready"
            : shots === 6
              ? "Last orders"
              : "At the counter"}
        </span>
        <span>{shots} / 6 poured</span>
      </figcaption>
    </figure>
  );
}
