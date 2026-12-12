import { useEffect, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
// @ts-expect-error react-dom is installed at runtime, but its type declarations are missing.
import { createPortal } from "react-dom";
import type { Photo } from "../data/photos";

export interface PhotoRingLabels {
  title: string;
  label: string;
  empty: string;
  close: string;
  fullSize: string;
  type: string;
  date: string;
  place: string;
}

interface PhotoRingProps {
  photos: Photo[];
  labels: PhotoRingLabels;
}

const AMP = 0.15;
const FALLOFF = 0.33;
const DELAY_MS = 60;

// Distancia mínima entre dos posiciones de un anillo de n elementos.
const ringDistance = (a: number, b: number, n: number) => {
  const raw = Math.abs(a - b);
  return Math.min(raw, n - raw);
};

// Estilo de cada miniatura según su distancia a la que tiene el cursor.
const neighbourStyle = (index: number, hovered: number | null, n: number): CSSProperties => {
  if (hovered === null) return {};
  const d = ringDistance(index, hovered, n);
  const opacity = Math.min(1, Math.max(0.4, 0.4 + 0.6 * (1 - d / Math.max(1, Math.floor(n / 4)))));
  return {
    "--amp": (AMP * Math.exp(-FALLOFF * d)).toFixed(4),
    "--itemOpacity": opacity.toFixed(3),
    "--itemBlur": `${d}px`,
    "--itemDelay": `${d * DELAY_MS}ms`,
  } as CSSProperties;
};

export default function PhotoRing({ photos, labels }: PhotoRingProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(motionPreference.matches);
    sync();
    motionPreference.addEventListener("change", sync);
    return () => motionPreference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex]);

  if (photos.length === 0) {
    return <p className="gallery-empty font-mono">{labels.empty}</p>;
  }

  const n = photos.length;
  const active = activeIndex !== null ? photos[activeIndex] : null;

  const handleGlow = (event: ReactPointerEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--gx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--gy", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      className={`photo-ring${active ? " is-paused" : ""}`}
      style={{ "--n": n } as CSSProperties}
      role="region"
      aria-label={labels.label}
      onPointerLeave={() => setHoveredIndex(null)}
    >
      <p className="photo-ring__hint font-mono">{labels.title}</p>

      <div className="photo-ring__stage">
        <div className="photo-ring__ring">
          {photos.map((photo, index) => (
            <div
              className="photo-ring__slot"
              key={photo.src}
              style={{ "--i": index } as CSSProperties}
            >
              <button
                type="button"
                className="photo-ring__item"
                style={
                  {
                    "--frame": photo.color,
                    ...neighbourStyle(index, hoveredIndex, n),
                  } as CSSProperties
                }
                aria-label={photo.alt}
                onPointerEnter={() => setHoveredIndex(index)}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                onClick={() => setActiveIndex(index)}
              >
                <img
                  className="photo-ring__img"
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {active && activeIndex !== null && createPortal(
        <div
          className="photo-card-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveIndex(null);
          }}
        >
          <article
            key={activeIndex}
            className="photo-card"
            role="dialog"
            aria-modal="true"
            aria-label={active.alt}
            style={{ "--frame": active.color } as CSSProperties}
            onPointerMove={handleGlow}
          >
            <header className="photo-card__head">
              <span className="photo-card__index font-mono">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <h3 className="photo-card__title">{active.alt}</h3>
              <button
                type="button"
                className="photo-card__close"
                aria-label={labels.close}
                onClick={() => setActiveIndex(null)}
              >
                ×
              </button>
            </header>

            <div className="photo-card__body">
              <p className="photo-card__type font-mono">{labels.type}</p>
              <img className="photo-card__media" src={active.src} alt={active.alt} draggable={false} />

              <dl className="photo-card__meta font-mono">
                {active.date && (
                  <div>
                    <dt>{labels.date}</dt>
                    <dd>{active.date}</dd>
                  </div>
                )}
                {active.place && (
                  <div>
                    <dt>{labels.place}</dt>
                    <dd>{active.place}</dd>
                  </div>
                )}
              </dl>

              <a className="photo-card__link font-mono" href={active.src} target="_blank" rel="noreferrer">
                {labels.fullSize}
              </a>
            </div>
          </article>
        </div>,
        document.body,
      )}
    </div>
  );
}
