"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { MOTION_ALLOWED } from "../../stack/media";

/**
 * The words and numbers of the figure. They come from the post that uses it, so that a post’s words
 * stay with the post. In the sentences, {kw} and {racks} stand for the numbers.
 */
export type RackPowerProps = {
  /** What an ordinary rack draws, in kW. */
  ordinary: number;
  least: number;
  most: number;
  step: number;
  /** Where the slider rests once the figure has opened. */
  start: number;
  slider: string;
  unit: string;
  result: string;
  /** For when one rack is just an ordinary rack. */
  resultSame: string;
  /** Points on the scale that come from the source, each with a button that goes there. */
  marks: { kw: number; name: string; detail: string }[];
  marksTitle: string;
};

const fill = (sentence: string, kw: number, racks: number) =>
  sentence.replace("{kw}", String(kw)).replace("{racks}", String(racks));

/** A whole number of racks where there is one, and one decimal place where there isn’t. */
const tidy = (racks: number) => (Number.isInteger(racks) ? racks : Number(racks.toFixed(1)));

/**
 * One rack beside the ordinary racks that draw the same power. The reader sets the power of the one
 * rack, and the row of small racks lights up to match. Each small rack can also be pressed, which
 * sets the power to that many of them.
 *
 * Colour alone doesn’t carry the meaning: a lit rack is solid and an unlit one is only an outline,
 * and the sentence underneath says the number.
 */
export function RackPower(props: RackPowerProps) {
  const { ordinary, least, most, step, start, slider, unit, result, resultSame, marks, marksTitle } = props;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const stopOpening = useRef(() => {});
  const [kw, setKw] = useState(start);
  const [used, setUsed] = useState(false);
  /** The small rack under the mouse, counted from 1. */
  const [pointed, setPointed] = useState<number | null>(null);

  const racks = kw / ordinary;
  const places = Math.ceil(most / ordinary);

  // The figure waits at the lowest power until it reaches the middle of the window, then rises once to where it rests.
  useEffect(() => {
    if (!window.matchMedia(MOTION_ALLOWED).matches) return;
    let timers: number[] = [];
    /** Until the reader has set the power themselves. */
    let opening = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setKw(least);
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const steps = Math.round((start - least) / step);
        timers = Array.from({ length: steps }, (_, index) =>
          window.setTimeout(() => setKw(least + (index + 1) * step), 500 + index * 130),
        );
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    observer.observe(root.current!);
    const stop = () => {
      opening = false;
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    // Nothing rises on paper. A figure that is still waiting is printed where it would have come to rest.
    const settle = () => {
      if (!opening) return;
      stop();
      flushSync(() => setKw(start));
    };
    window.addEventListener("beforeprint", settle);
    stopOpening.current = stop;
    return () => {
      stop();
      window.removeEventListener("beforeprint", settle);
    };
  }, [least, start, step]);

  const change = (next: number) => {
    stopOpening.current();
    setUsed(true);
    setKw(Math.min(most, Math.max(least, next)));
  };

  const said = (power: number) =>
    power === ordinary ? fill(resultSame, power, 1) : fill(result, power, tidy(power / ordinary));

  return (
    <div ref={root} className="rack-power">
      <div className="rp-stage">
        {/* The one rack. Its door fills with the colour of the post as its power rises. */}
        <div className="rp-one" style={{ "--share": (kw - least) / (most - least) } as CSSProperties} aria-hidden="true">
          <span className="rp-plate">
            <strong>{kw}</strong> {unit}
          </span>
          <span className="rp-door" />
        </div>
        <span className="rp-equals" aria-hidden="true">
          =
        </span>
        <ol className="rp-many" aria-hidden="true" onPointerLeave={() => setPointed(null)}>
          {Array.from({ length: places }, (_, index) => {
            const number = index + 1;
            const lit = number <= Math.floor(racks + 1e-9);
            // What is left over shows as a part-lit rack: 7.5 kW is one and a half.
            const part = !lit && number === Math.floor(racks) + 1 ? racks - Math.floor(racks) : 0;
            return (
              <li
                key={number}
                className={lit ? "rp-rack rp-on" : part > 0 ? "rp-rack rp-part" : "rp-rack"}
                data-pointed={pointed !== null && number <= pointed ? "" : undefined}
                style={{ "--i": index, "--part": part } as CSSProperties}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(number)}
                onClick={() => change(number * ordinary)}
              />
            );
          })}
        </ol>
      </div>

      <p className="rp-result">
        {/* Screen readers announce the new sentence, but only once the reader has changed something. */}
        <output htmlFor={id} aria-live={used ? "polite" : "off"}>
          {said(pointed !== null ? pointed * ordinary : kw)}
        </output>
      </p>

      <div className="slider rp-slider">
        <label htmlFor={id}>{slider}</label>
        <span className="slider-value" aria-hidden="true">
          {kw} {unit}
        </span>
        <input
          id={id}
          type="range"
          min={least}
          max={most}
          step={step}
          value={kw}
          aria-valuetext={`${kw} ${unit}`}
          autoComplete="off" // Some browsers put a slider back where it was after a reload, but not its label.
          style={{ "--share": (kw - least) / (most - least) } as CSSProperties}
          onChange={(event) => change(event.target.valueAsNumber)}
        />
      </div>

      <div className="rp-marks">
        <p id={`${id}-marks`}>{marksTitle}</p>
        <ul aria-labelledby={`${id}-marks`}>
          {marks.map((mark) => (
            <li key={mark.kw}>
              <button type="button" aria-pressed={kw === mark.kw} onClick={() => change(mark.kw)}>
                <strong>
                  {mark.kw} {unit}
                </strong>
                <span>{mark.name}</span>
              </button>
              <small>{mark.detail}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
