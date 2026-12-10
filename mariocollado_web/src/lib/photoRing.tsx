import { useEffect, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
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

export default function PhotoRing({ photos, labels }: PhotoRingProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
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
      style={{ "--n": photos.length } as CSSProperties}
      role="region"
      aria-label={labels.label}
    >
      <p className="photo-ring__hint font-mono">{labels.title}</p>

      <div className="photo-ring__stage">
        <div className="photo-ring__rotor">
          {photos.map((photo, index) => (
            <div
              className="photo-ring__slot"
              key={photo.src}
              style={{ "--i": index } as CSSProperties}
            >
              <button
                type="button"
                className="photo-ring__item"
                style={{ "--frame": photo.color } as CSSProperties}
                aria-label={photo.alt}
                onClick={() => setActiveIndex(index)}
              >
                <span className="photo-ring__upright">
                  <span className="photo-ring__spin">
                    <img
                      className="photo-ring__img"
                      src={photo.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {active && activeIndex !== null && (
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
            <button
              type="button"
              className="photo-card__close"
              aria-label={labels.close}
              onClick={() => setActiveIndex(null)}
            >
              ×
            </button>
            <header className="photo-card__top font-mono">
              <span>{String(activeIndex + 1).padStart(2, "0")}</span>
              <span>{labels.type}</span>
            </header>
            <div className="photo-card__media">
              <img src={active.src} alt={active.alt} draggable={false} />
            </div>
            <h3 className="photo-card__title">{active.alt}</h3>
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
          </article>
        </div>
      )}
    </div>
  );
}
