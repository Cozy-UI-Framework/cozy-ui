import * as React from "react";
import {
  Artboard,
  CameraShot,
  CaptionTrack,
  Composition,
  DecorativeFrame,
  Pattern,
  Ribbon,
  TypographyLockup,
  useArtboard,
  useComposition,
  type BoardProps,
  type Rate,
} from "@/creative";

function TeaGarden({ transparent }: { transparent?: boolean }) {
  const b = useArtboard(),
    { colors: c, short: s, width: w, height: h } = b;
  const { seconds: t, fps } = useComposition();
  const step = Math.sin((t * Math.PI) / 2);
  const ink = c.outline,
    cream = c["surface-top"],
    jade = c.success,
    honey = c.reward;
  const eye = Math.abs((t % 3) - 2) < 0.09;
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      {!transparent && <Pattern />}
      <DecorativeFrame />
      <g
        transform={`translate(${w / 2} ${h * 0.456}) scale(${Math.min(s / 870, h / 840)})`}
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor={c["page-sky"]} />
            <stop offset="1" stopColor={cream} />
          </linearGradient>
        </defs>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {[0, 1, 2].map((i) => {
              const phase = (t / 4 + i / 3 + (side === 1 ? 0.2 : 0)) % 1;
              return (
                <g
                  key={i}
                  opacity={Math.sin(Math.PI * phase)}
                  transform={`translate(${285 + 35 * Math.cos(phase * 6.28 + i)} ${145 - phase * 325}) rotate(${phase * 300})`}
                >
                  <path
                    d="M-17 0Q0-19 17 0Q0 19-17 0Z"
                    fill={i % 2 ? jade : honey}
                    strokeWidth="2"
                  />
                  <path d="M-17 0h23" fill="none" strokeWidth="2" />
                </g>
              );
            })}
          </g>
        ))}
        <circle r="207" fill={`url(#${id})`} />
        <g stroke="none">
          <circle cx="97" cy={-103 + step * 6} r="51" fill={honey} />
          {[
            [-93, -116],
            [85, -58],
          ].map(([x, y], i) => (
            <path
              key={i}
              transform={`translate(${x + step * 11} ${y})`}
              fill={cream}
              d="M-69 0 Q-62-20 -40-16 C-27-58 26-47 34-17 Q56-25 68 0Z"
            />
          ))}
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              d="M91 105Q237 22 247 -45 M172 39 Q172 -15 201 -49"
              fill="none"
            />
            {[
              [179, 28, -41],
              [200, 4, 17],
              [226, -22, -22],
              [148, 66, 27],
              [204, 51, 52],
            ].map(([x, y, a], i) => (
              <path
                key={i}
                transform={`translate(${x} ${y}) rotate(${a + step * 4})`}
                d="M0 0 Q-1 -54 43 -58 Q47 -12 0 0Z"
                fill={i % 2 ? jade : c["success-bright"]}
              />
            ))}
            <path
              d="M269 24q5 28 23 31q-19 3-23 29q-5-25-22-29q18-4 22-31Z"
              fill={honey}
              strokeWidth="3"
            />
          </g>
        ))}
        <ellipse
          cy="182"
          rx="240"
          ry="28"
          fill={ink}
          opacity={b.shadow}
          stroke="none"
        />
        <g fill={cream}>
          <ellipse cy="157" rx="207" ry="38" />
          <path d="M136 29C246-33 258 88 156 102L142 79C216 75 212 12 148 56Z" />
        </g>
        <ellipse cy="16" rx="169" ry="50" fill={cream} />
        <ellipse cy="17" rx="150" ry="37" fill={c["surface-wall"]} />
        <g transform={`translate(0 ${step * 6})`}>
          <path
            fill={cream}
            d="M-108 30 Q-129-17 -96-60 L-93-128 Q-90-151 -39-99 Q0-108 39-99 Q90-151 93-128 L96-60 Q129-17 108 30Z"
          />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M58-93L83-116L85-78Z" stroke="none" fill={c.primary} />
              <ellipse cx="44" cy="-40" rx="8" ry={eye ? 1 : 12} fill={ink} />
              <ellipse
                cx="71"
                cy="-20"
                rx="16"
                ry="8"
                fill={c.primary}
                stroke="none"
                opacity=".55"
              />
              <path d="M0-28q8 16 18 2" fill="none" />
            </g>
          ))}
          <path d="M-7-34h14l-7 7Z" fill={ink} />
          <path
            d="M0-104q-54-12-47-51q46 2 47 51q5-48 53-48q-2 46-53 48"
            fill={jade}
          />
        </g>
        <path
          d="M-169 16C-160 229 160 229 169 16Q0 106-169 16Z"
          fill={c.primary}
          opacity={b.opacity}
        />
        <path
          d="M-149 66Q0 133 149 66"
          stroke={c["primary-text"]}
          strokeWidth="8"
          fill="none"
        />
        {[-1, 1].map((side) => (
          <ellipse
            key={side}
            cx={side * 74}
            cy="49"
            rx="28"
            ry="19"
            fill={cream}
          />
        ))}
        <path
          d="M0 104L9 120L27 124L14 137L16 153L0 146L-16 153L-14 137L-27 124L-9 120Z"
          fill={honey}
          strokeWidth="3"
        />
      </g>
      <Ribbon text="THE LITTLE TEAHOUSE" y={0.122} />
      <TypographyLockup
        title={t < 8 ? "Matcha Morning" : "Tea for two"}
        subtitle={
          t >= 4 && t < 7
            ? undefined
            : t < 8
              ? "A quiet cup before the day begins"
              : "Open daily from sunrise"
        }
        y={0.79}
      />
      <CaptionTrack
        cues={[
          { from: fps * 4, until: fps * 7, text: "One more minute, please." },
        ]}
      />
    </>
  );
}
export function TeaPrint({
  frame = 0,
  fps = 30,
  ...props
}: BoardProps & { frame?: number; fps?: Rate }) {
  return (
    <Composition frame={frame} fps={fps}>
      <Artboard {...props}>
        <CameraShot from={0} until={fps * 8} zoom={1.018}>
          <TeaGarden transparent={props.transparent} />
        </CameraShot>
      </Artboard>
    </Composition>
  );
}
