"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { built } from "@/content/site";
import { MOTION_ALLOWED } from "../stack/media";

type ToolProps = {
  /** The clip is public/videos/<id>-av1.mp4, with <id>-h264.mp4 for browsers without AV1. */
  id: string;
  name: string;
  /** How many people use it, in words. */
  users: string;
  seconds: number;
  parts: readonly { from: number; text: string }[];
  /** Names shown on the picture, for several pages within one part. An empty name clears the picture. */
  tags?: readonly { from: number; text: string }[];
};

type Playback = "stopped" | "playing" | "finished";

const ICONS = {
  stopped: "M8 5.5v13l11-6.5z",
  playing: "M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z",
  finished: "M12 5.5a6.5 6.5 0 1 1-6.2 4.5h2.2A4.5 4.5 0 1 0 12 7.5v3L7 6.5l5-4z",
};

/**
 * The front of a piece of rack equipment, with a screen that swings out from under it to show the
 * tool at work. Nothing is downloaded until someone opens it.
 *
 * It is an ordinary <details> with an ordinary <video> inside. Without scripts, both still work.
 */
export function Tool({ id, name, users, seconds, parts, tags }: ToolProps) {
  const unit = useRef<HTMLDetailsElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLOListElement>(null);
  const [ready, setReady] = useState(false);
  const [playback, setPlayback] = useState<Playback>("stopped");
  const [current, setCurrent] = useState(0);
  const [tag, setTag] = useState<string>();
  /** Shown only if the clip doesn’t start by itself, because it opens on an empty stage. */
  const [poster, setPoster] = useState<string>();
  const still = `/videos/${id}.webp`;

  // While it plays, keep the bars, the highlighted part and the name in time with the picture.
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    const show = () => {
      const time = video.current!.currentTime;
      const index = Math.max(0, parts.findLastIndex(({ from }) => time >= from - 0.02));
      [...progress.current!.children].forEach((part, i) => {
        const { from } = parts[i];
        const to = parts[i + 1]?.from ?? seconds;
        const played = Math.min(1, Math.max(0, (time - from) / (to - from)));
        (part as HTMLElement).style.setProperty("--played", played.toFixed(4));
      });
      setCurrent(index);
      setTag(tags?.findLast(({ from }) => time >= from - 0.02)?.text);
      if (playback === "playing") frame = requestAnimationFrame(show);
    };
    show();
    return () => cancelAnimationFrame(frame);
  }, [ready, playback, parts, tags, seconds]);

  // Stop when the screen has scrolled out of sight. The first report can come while the screen is
  // still folded away, so only one that has been seen can go out of sight.
  useEffect(() => {
    if (playback !== "playing") return;
    let seen = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) seen = true;
      else if (seen) video.current!.pause();
    });
    observer.observe(video.current!);
    return () => observer.disconnect();
  }, [playback]);

  const start = (from?: number) => {
    if (from !== undefined) video.current!.currentTime = from;
    // Refused if, for example, a phone is saving its battery. Then there is a still, and the button.
    video.current!.play().catch(() => setPoster(still));
  };

  const onToggle = () => {
    if (!unit.current!.open) return video.current!.pause();
    setReady(true);
    const smooth = window.matchMedia(MOTION_ALLOWED).matches;
    if (smooth) start(playback === "finished" ? 0 : undefined);
    else setPoster(still);
    // Once the screen has swung out, bring all of it into view.
    setTimeout(() => unit.current!.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" }), smooth ? 520 : 0);
  };

  const onButton = () => {
    if (playback === "playing") video.current!.pause();
    else start(playback === "finished" ? 0 : undefined);
  };

  const label = { stopped: built.play, playing: built.pause, finished: built.again }[playback];

  return (
    <details ref={unit} className="unit" onToggle={onToggle}>
      <summary className="unit-front" style={{ "--still": `url(${still})` } as CSSProperties}>
        <span className="unit-label">
          <h3>{name}</h3>
          <span className="unit-users">{users}</span>
          <span className="unit-action">
            <span className="when-closed">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS.stopped} />
              </svg>
              {built.watch} <span className="unit-length">{Math.round(seconds)} seconds</span>
            </span>
            <span className="when-open">{built.close}</span>
          </span>
        </span>
        <span className="grille" aria-hidden="true" />
      </summary>
      <div className="screen">
        <div className="screen-picture">
          <video
            ref={video}
            width={1280}
            height={800}
            muted
            playsInline
            preload="none"
            controls={!ready}
            poster={poster}
            aria-label={name}
            onPlay={(event) => {
              setPlayback("playing");
              for (const other of document.querySelectorAll("video")) if (other !== event.currentTarget) other.pause();
            }}
            onPause={(event) => setPlayback(event.currentTarget.ended ? "finished" : "stopped")}
            onEnded={() => setPlayback("finished")}
            onSeeking={() => setPlayback((was) => (was === "finished" ? "stopped" : was))}
            onClick={ready ? onButton : undefined}
          >
            <source src={`/videos/${id}-av1.mp4`} type='video/mp4; codecs="av01.0.05M.08"' />
            <source src={`/videos/${id}-h264.mp4`} type='video/mp4; codecs="avc1.640028"' />
          </video>
          {/* The parts below already say what these pages are about. */}
          {tag ? (
            <p className="screen-tag" aria-hidden="true">
              {tag}
            </p>
          ) : null}
          {ready ? (
            <button type="button" className="screen-button" data-playing={playback === "playing" || undefined} onClick={onButton}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS[playback]} />
              </svg>
              <span>{label}</span>
            </button>
          ) : null}
        </div>
        <ol ref={progress} className="parts">
          {parts.map(({ from, text }, index) => (
            <li key={text} aria-current={ready && index === current ? "step" : undefined}>
              {ready ? (
                <button type="button" onClick={() => start(from)}>
                  {text}
                </button>
              ) : (
                <span>{text}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}
