"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** One source, with its words already written out for the card. */
export type CardSource = {
  number: number;
  title: string;
  /** Who published it, with the author if there is one. */
  by: string;
  url: string;
  /** The site it is on, without the www. */
  site: string;
  kind: string;
  published?: string;
  checked: string;
  where?: string;
  interest?: string;
  note?: string;
};

export type CardLabels = {
  published: string;
  checked: string;
  where: string;
  interest: string;
  open: string;
};

type Shown = {
  number: number;
  /** Opened by a click, a tap or the keyboard, so it stays until it is closed. */
  held: boolean;
};

/** How long the mouse has to rest on a number before its card opens, in milliseconds. */
const PAUSE = 140;
/** How long a card waits once the mouse has left, so that the mouse can cross over to it. */
const GRACE = 220;
/** The least space between a card and the edge of the window, in pixels. */
const EDGE = 12;
/** The space between a card and the number it belongs to. */
const GAP = 8;

/**
 * Wraps the text of a post. Each source number in it opens a card about that source: when the mouse
 * rests on it, when it is tapped, or when it is chosen with the keyboard.
 *
 * The numbers themselves are ordinary links to the list of sources at the foot of the post, so they
 * still lead to the source where scripts don’t run. There is one card, which moves to whichever
 * number is open.
 */
export function SourceCards({
  sources,
  labels,
  children,
}: {
  sources: readonly CardSource[];
  labels: CardLabels;
  children: ReactNode;
}) {
  const text = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  /** The number in the text that the card belongs to. */
  const anchor = useRef<HTMLAnchorElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  /** Whether the keyboard opened the card, in which case it takes the keyboard with it. */
  const byKeyboard = useRef(false);
  const [shown, setShown] = useState<Shown | null>(null);

  const wait = (milliseconds: number, then: () => void) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(then, milliseconds);
  };

  const close = useCallback((returnFocus = false) => {
    window.clearTimeout(timer.current);
    const number = anchor.current;
    number?.removeAttribute("aria-expanded");
    anchor.current = null;
    setShown(null);
    if (returnFocus) number?.focus();
  }, []);

  const open = (number: HTMLAnchorElement, held: boolean) => {
    window.clearTimeout(timer.current);
    anchor.current?.removeAttribute("aria-expanded");
    anchor.current = number;
    number.setAttribute("aria-expanded", "true");
    setShown({ number: Number(number.dataset.source), held });
  };

  /** Puts the card under its number, or above it when there is more room there, and inside the window. */
  const place = useCallback(() => {
    const number = anchor.current;
    const box = card.current;
    if (!number || !box) return;
    const at = number.getBoundingClientRect();
    // The number has been scrolled out of sight, so the card has nothing left to point at.
    if (at.bottom < 0 || at.top > window.innerHeight) return close();
    const { offsetWidth: width, offsetHeight: height } = box;
    const left = Math.min(Math.max(at.left - 20, EDGE), window.innerWidth - width - EDGE);
    const below = at.bottom + GAP;
    const above = at.top - GAP - height;
    const fitsBelow = below + height <= window.innerHeight - EDGE;
    const top = fitsBelow || above < EDGE ? below : above;
    box.style.left = `${Math.max(left, EDGE)}px`;
    box.style.top = `${top}px`;
  }, [close]);

  // Before the card is painted: lift it above the rest of the page and put it in its place.
  useLayoutEffect(() => {
    const box = card.current;
    if (!shown || !box) return;
    try {
      if (!box.matches(":popover-open")) box.showPopover();
    } catch {
      // An older browser. The card still shows, held above the page by its own styles.
    }
    place();
    if (byKeyboard.current) box.focus();
  }, [shown, place]);

  // While a card is open: keep it beside its number, and close it on Escape or a click elsewhere.
  useEffect(() => {
    if (!shown) return;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPress = (event: PointerEvent) => {
      const where = event.target as Node;
      if (!card.current?.contains(where) && !anchor.current?.contains(where)) close();
    };
    window.addEventListener("scroll", follow, { passive: true, capture: true });
    window.addEventListener("resize", follow);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [shown, place, close]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const numberAt = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLAnchorElement>("a.cite") : null;

  const source = shown && sources.find(({ number }) => number === shown.number);

  return (
    <>
      <div
        ref={text}
        // A mouse only has to rest on a number. Fingers and pens get a tap, which is the click below.
        onPointerOver={(event) => {
          const number = numberAt(event.target);
          if (!number || event.pointerType !== "mouse" || number === anchor.current) return;
          if (shown?.held) return;
          wait(PAUSE, () => {
            byKeyboard.current = false;
            open(number, false);
          });
        }}
        onPointerOut={(event) => {
          const number = numberAt(event.target);
          if (!number || number.contains(event.relatedTarget as Node | null)) return;
          if (number !== anchor.current) return window.clearTimeout(timer.current);
          if (!shown?.held) wait(GRACE, close);
        }}
        onClick={(event) => {
          const number = numberAt(event.target);
          // With a modifier key the reader wants the link itself, in a new tab for example.
          if (!number || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (number === anchor.current && shown?.held) return close();
          // The Enter key arrives as a click that no pointer made.
          byKeyboard.current = event.detail === 0;
          open(number, true);
        }}
      >
        {children}
      </div>

      {source && (
        <div
          ref={card}
          className="source-card"
          popover="manual"
          role="dialog"
          aria-modal="false"
          aria-labelledby="source-card-title"
          tabIndex={-1}
          onPointerEnter={() => window.clearTimeout(timer.current)}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse" && !shown?.held) wait(GRACE, close);
          }}
        >
          <p className="card-kind">{source.kind}</p>
          <p className="card-title" id="source-card-title">
            {source.title}
          </p>
          <p className="card-by">{source.by}</p>
          <dl className="card-facts">
            {source.published && (
              <div>
                <dt>{labels.published}</dt>
                <dd>{source.published}</dd>
              </div>
            )}
            <div>
              <dt>{labels.checked}</dt>
              <dd>{source.checked}</dd>
            </div>
            {source.where && (
              <div>
                <dt>{labels.where}</dt>
                <dd>{source.where}</dd>
              </div>
            )}
            {source.interest && (
              <div>
                <dt>{labels.interest}</dt>
                <dd>{source.interest}</dd>
              </div>
            )}
          </dl>
          {source.note && <p className="card-note">{source.note}</p>}
          <p className="card-links">
            <a href={source.url} rel="noopener">
              {labels.open} <span className="card-site">({source.site})</span>
            </a>
          </p>
        </div>
      )}
    </>
  );
}
