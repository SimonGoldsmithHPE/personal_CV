"use client";

import { memo, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { tokenFigure } from "@/content/site";
import { MOTION_ALLOWED } from "../stack/media";
import { arrange, MOST_LAYERS, SHADOWS, VIEW, type Layer } from "./drawing";
import { createPlayer, type Numbers, type Player } from "./player";

/** The figure starts by showing today’s bill, then builds up this example. */
const TODAY: Numbers = { lower: 0, times: 1 };
const EXAMPLE: Numbers = { lower: 75, times: 8 };

const MOST_PER_CENT = 90;

/** The opening: the price falls in small steps, then usage grows a layer at a time. */
const SCRIPT: { after: number; numbers: Numbers }[] = [
  ...Array.from({ length: EXAMPLE.lower / 5 }, (_, i) => ({ after: 500 + i * 75, numbers: { lower: (i + 1) * 5, times: 1 } })),
  ...Array.from({ length: EXAMPLE.times - 1 }, (_, i) => ({ after: 2100 + i * 240, numbers: { ...EXAMPLE, times: i + 2 } })),
];

/** `words` are printed on top, one line each. Only the last layer to arrive can be read. */
function LayerShape({ layer, of, words }: { layer: Layer; of: "today" | "later"; words: string[] }) {
  return (
    <g data-layer-of={of} opacity={layer.opacity}>
      <path className="layer-top" d={layer.top} />
      <path className="layer-near" d={layer.near} />
      <path className="layer-side" d={layer.side} />
      <text transform={layer.label}>
        {words.map((word, index) => (
          <tspan key={word} className={index === words.length - 1 ? "layer-word" : undefined} x="0" y={words.length === 1 ? 0 : [-22, 48][index]}>
            {word}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/** Drawn once with the finished example. After that, the player moves it. */
const Stacks = memo(function Stacks({ picture }: { picture: RefObject<SVGSVGElement | null> }) {
  const { today, later, level } = arrange(1 - EXAMPLE.lower / 100, EXAMPLE.times);
  return (
    <svg ref={picture} className="stacks" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true">
      <radialGradient id="stack-shadow">
        <stop offset="0.45" stopColor="var(--color-ink)" stopOpacity="0.3" />
        <stop offset="1" stopColor="var(--color-ink)" stopOpacity="0" />
      </radialGradient>
      {SHADOWS.map(({ x, y, across, along }) => (
        <ellipse key={x} cx={x} cy={y} rx={across} ry={along} fill="url(#stack-shadow)" />
      ))}
      <LayerShape layer={today} of="today" words={[tokenFigure.today]} />
      {Array.from({ length: MOST_LAYERS }, (_, index) => (
        <LayerShape key={index} layer={later[index]} of="later" words={[`${index + 1}×`, tokenFigure.tokens]} />
      ))}
      <path data-level className="today-level" d={level} />
    </svg>
  );
});

type SliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  shown: string;
  onChange: (value: number) => void;
};

/** A fibre-optic cable with a plug to pull along it. */
function Slider({ id, label, value, min, max, step, shown, onChange }: SliderProps) {
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <span className="slider-value" aria-hidden="true">
        {shown}
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        autoComplete="off" // Some browsers put a slider back where it was after a reload, but not its label.
        style={{ "--share": (value - min) / (max - min) } as CSSProperties}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </div>
  );
}

/** Shows how a falling price and growing use pull the bill in opposite directions. */
export function TokenFigure() {
  const picture = useRef<SVGSVGElement>(null);
  const player = useRef<Player>(null);
  const stopOpening = useRef(() => {});
  const [numbers, setNumbers] = useState(EXAMPLE);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    const created = createPlayer(picture.current!, EXAMPLE);
    player.current = created;
    return () => created.stop();
  }, []);

  useEffect(() => {
    player.current?.moveTo(numbers, !window.matchMedia(MOTION_ALLOWED).matches);
  }, [numbers]);

  // Wait with today’s bill until the figure reaches the middle of the window, then play the opening once.
  useEffect(() => {
    if (!window.matchMedia(MOTION_ALLOWED).matches) return;
    let timers: number[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNumbers(TODAY);
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timers = SCRIPT.map(({ after, numbers: next }) => window.setTimeout(() => setNumbers(next), after));
      },
      { rootMargin: "-38% 0px -38% 0px" },
    );
    observer.observe(picture.current!);
    stopOpening.current = () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    return stopOpening.current;
  }, []);

  const change = (part: Partial<Numbers>) => {
    stopOpening.current();
    setUsed(true);
    setNumbers((current) => ({ ...current, ...part }));
  };

  // Prices move in steps of 5%, so two decimal places are always exact.
  const bill = Number(((1 - numbers.lower / 100) * numbers.times).toFixed(2));
  return (
    <div className="token-figure">
      <Stacks picture={picture} />
      <p className="bills">
        <span>{tokenFigure.todaysBill}</span>
        {/* Screen readers announce the new bill, but only once a visitor moves a slider. */}
        <output htmlFor="token-price token-use" aria-live={used ? "polite" : "off"}>
          {tokenFigure.bill(bill)}
        </output>
      </p>
      <div className="sliders">
        <Slider
          id="token-price"
          label={tokenFigure.price}
          value={numbers.lower}
          min={0}
          max={MOST_PER_CENT}
          step={5}
          shown={tokenFigure.priceValue(numbers.lower)}
          onChange={(lower) => change({ lower })}
        />
        <Slider
          id="token-use"
          label={tokenFigure.use}
          value={numbers.times}
          min={1}
          max={MOST_LAYERS}
          step={1}
          shown={tokenFigure.useValue(numbers.times)}
          onChange={(times) => change({ times })}
        />
      </div>
      <p className="figure-note">{tokenFigure.explanation}</p>
    </div>
  );
}
