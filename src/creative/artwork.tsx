import * as React from "react";
import {
  dimensions,
  foundation,
  type Format,
  type Palette,
  type Finish,
} from "./foundations";
export type BoardProps = {
  format?: Format;
  palette?: Palette;
  material?: Finish;
  bleed?: number;
  transparent?: boolean;
  low?: boolean;
  label: string;
  children?: React.ReactNode;
};
const Board = React.createContext({
  ...dimensions("wide"),
  ...foundation(),
  material: "plastic" as Finish,
});
export const useArtboard = () => React.useContext(Board);
export const Artboard = React.forwardRef<SVGSVGElement, BoardProps>(
  function Artboard(
    {
      format = "wide",
      material = "plastic",
      palette = "village",
      transparent,
      low,
      bleed = 0,
      label,
      children,
    },
    ref,
  ) {
    const b = {
      ...dimensions(format, bleed),
      ...foundation(palette, material, low),
      material,
    };
    return (
      <Board.Provider value={b}>
        <svg
          ref={ref}
          role="img"
          aria-label={label}
          xmlns="http://www.w3.org/2000/svg"
          width={b.outerWidth}
          height={b.outerHeight}
          viewBox={[-bleed, -bleed, b.outerWidth, b.outerHeight].join(" ")}
          style={{ width: "100%", height: "auto", display: "block" }}
          fontFamily="system-ui, sans-serif"
          fill={b.colors.text}
        >
          <title>{label}</title>
          {!transparent && (
            <rect
              x={-bleed}
              y={-bleed}
              width={b.outerWidth}
              height={b.outerHeight}
              fill={b.colors.page}
            />
          )}
          {children}
        </svg>
      </Board.Provider>
    );
  },
);
export function Poster(props: BoardProps) {
  return <Artboard format="story" {...props} />;
}
export function Cover(props: BoardProps) {
  return <Artboard format="social" {...props} />;
}
export function Sticker(props: BoardProps) {
  return <Artboard format="square" transparent {...props} />;
}
export function SafeArea({
  children,
  inset,
}: {
  children: React.ReactNode;
  inset?: number;
}) {
  const b = useArtboard(),
    m = inset ?? b.safe * b.short;
  return (
    <svg
      x={m}
      y={m}
      width={b.width - 2 * m}
      height={b.height - 2 * m}
      overflow="hidden"
    >
      {children}
    </svg>
  );
}
export function Pattern({ density = 12 }: { density?: number }) {
  const b = useArtboard(),
    id = React.useId().replace(/[^a-zA-Z0-9]/g, ""),
    u = b.short / Math.max(2, Math.min(48, density));
  return (
    <>
      <defs>
        <pattern id={id} width={u} height={u} patternUnits="userSpaceOnUse">
          <circle
            cx={u / 2}
            cy={u / 2}
            r={u * 0.055}
            fill={b.colors.text}
            opacity={0.16}
          />
          {b.grain > 0 &&
            Array.from({ length: 48 }, (_, i) => (
              <path
                key={i}
                d={`M${(((i * 37) % 53) * u) / 53} ${(((i * 11) % 47) * u) / 47}l2 -1`}
                stroke={b.colors.text}
                opacity={b.grain}
              />
            ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </>
  );
}
export function DecorativeFrame() {
  const { short, width, height, colors } = useArtboard();
  return (
    <>
      {[0.026, 0.039].map((k, i) => (
        <rect
          key={k}
          x={short * k}
          y={short * k}
          width={width - 2 * short * k}
          height={height - 2 * short * k}
          rx={short * 0.045}
          stroke={colors.text}
          strokeWidth={short * (i ? 0.002 : 0.006)}
          fill="none"
        />
      ))}
    </>
  );
}
export function TypographyLockup({
  title,
  subtitle,
  y = 0.72,
}: {
  title: string;
  subtitle?: string;
  y?: number;
}) {
  const { width, height, short, heading, body, colors } = useArtboard();
  const fit = (s: string, k: number) =>
    Math.min(
      short * k,
      (width * 0.8) / Math.max(1, Array.from(s).length * 0.7),
    );
  return (
    <g
      textAnchor="middle"
      transform={`translate(${width / 2} ${height * y})`}
      fill={colors.text}
    >
      <text fontSize={fit(title, heading)} fontWeight="900">
        {title}
      </text>
      {subtitle && (
        <text y={short * 0.066} fontWeight="600" fontSize={fit(subtitle, body)}>
          {subtitle}
        </text>
      )}
    </g>
  );
}
export function Ribbon({ text, y = 0.13 }: { text: string; y?: number }) {
  const { width, height, short, colors, depth, opacity } = useArtboard();
  return (
    <g
      transform={`translate(${width / 2} ${height * y}) scale(${short / 1000})`}
    >
      <path fill={colors["primary-wall"]} d="M-222 -21h444v59h-444l22-30z" />
      <rect
        x="-182"
        y={-38 + depth * 1000}
        width="364"
        height="68"
        rx="17"
        fill={colors["primary-wall"]}
      />
      <rect
        x="-182"
        y="-38"
        width="364"
        height="68"
        rx="17"
        opacity={opacity}
        fill={colors.primary}
      />
      <text
        y="6"
        fill={colors["primary-text"]}
        fontWeight="800"
        textAnchor="middle"
        fontSize={Math.min(31, 440 / Math.max(1, text.length))}
      >
        {text}
      </text>
    </g>
  );
}
export function Seal({ text }: { text: string }) {
  const { width, height, short, colors } = useArtboard();
  return (
    <g
      transform={`translate(${width - short * 0.155} ${height - short * 0.16}) rotate(-12) scale(${short / 1000})`}
    >
      <circle
        r="84"
        fill={colors.reward}
        stroke={colors.outline}
        strokeWidth="5"
      />
      <circle
        r="70"
        fill="none"
        stroke={colors["reward-text"]}
        strokeDasharray="6 6"
        strokeWidth="3"
      />
      <text
        y="9"
        textAnchor="middle"
        fontWeight="900"
        fontSize={Math.min(30, 165 / Math.max(1, text.length))}
        fill={colors["reward-text"]}
      >
        {text}
      </text>
    </g>
  );
}
export function AssetSlot({
  src,
  fit = "contain",
  focal = [0.5, 0.5],
  width,
  height,
  x = 0,
  y = 0,
}: {
  src: string;
  fit?: "cover" | "contain";
  focal?: [number, number];
  width?: number;
  height?: number;
  x?: number;
  y?: number;
}) {
  const b = useArtboard();
  const align = (n: number) => (n < 0.33 ? "Min" : n > 0.67 ? "Max" : "Mid");
  return (
    <image
      x={x}
      y={y}
      width={width ?? b.width}
      height={height ?? b.height}
      href={src}
      preserveAspectRatio={`x${align(focal[0])}Y${align(focal[1])} ${fit === "cover" ? "slice" : "meet"}`}
    />
  );
}
