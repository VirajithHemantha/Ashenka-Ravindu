import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

import { INVITATION } from "./invitation";
import RsvpForm from "./Rsvp";
import "./envelope.css";

/* 0 = sealed, 1 = four flaps folding open, 2 = card presented in the middle */
type Stage = 0 | 1 | 2;

const EASE = [0.65, 0, 0.35, 1] as const;
const SONG = "/music/river-flows-in-you-45s.mp3";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* Four flaps meeting at the centre of the X; each one hinges on its own edge.
   Listed bottom layer first: the sides lie under the bottom flap, the top flap closes over all. */
const FLAPS = [
  { side: "left", path: "M0,0 L50.5,59 L0,100 Z", origin: { originX: 0, originY: 0.5 }, rotate: { rotateY: -180 }, z: 3, delay: 0.75 },
  { side: "right", path: "M100,0 L49.5,59 L100,100 Z", origin: { originX: 1, originY: 0.5 }, rotate: { rotateY: 180 }, z: 3, delay: 0.75 },
  { side: "bottom", path: "M0,100 L50,58.5 L100,100 Z", origin: { originX: 0.5, originY: 1 }, rotate: { rotateX: -180 }, z: 4, delay: 0.4 },
  { side: "top", path: "M0,0 H100 L51.5,58.2 Q50,60 48.5,58.2 Z", origin: { originX: 0.5, originY: 0 }, rotate: { rotateX: 180 }, z: 5, delay: 0 },
];
const FLAP_TIME = 1.1;
/* once fully open, the envelope fades out and leaves only the card */
const ENVELOPE_FADE = { duration: 0.8, ease: "easeInOut" } as const;

/* Guest name from the personalised link: /{name} (or ?to={name}) */
function readGuestName(): string | null {
  const fromQuery = new URLSearchParams(window.location.search).get("to");
  if (fromQuery?.trim()) return fromQuery.trim();

  const segment = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (!segment || segment.includes("/") || /\.html?$/i.test(segment)) return null;

  try {
    return decodeURIComponent(segment).trim() || null;
  } catch {
    return null;
  }
}

function Monogram() {
  return (
    <svg className="monogram" viewBox="360 88 390 546" aria-hidden="true">
      {/* hairlines: left leg of the A, shared crossbar, bowl of the R */}
      <path
        d="M500 108 L394 392 M422 323 H635 C738 323 738 471 635 471 H550"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
      />
      {/* A: thick right leg and serifs */}
      <path d="M503 90 L515 108 L604 372 Q613 397 641 401 V406 H574 V401 Q592 397 586 378 L490 122 Z" />
      <path d="M392 384 L402 386 Q402 397 413 401 V406 H363 V401 Q385 398 392 384 Z" />
      {/* R: stem and leg */}
      <path d="M510 320 H552 V596 Q553 618 572 625 V631 H506 V625 Q524 618 525 596 V346 Q525 328 510 326 Z" />
      <path d="M602 470 H630 L690 575 Q712 615 747 626 V631 Q712 633 690 606 Z" />
    </svg>
  );
}

function Card({ guestName, onRsvp }: { guestName: string | null; onRsvp?: () => void }) {
  return (
    <div className="card-paper card-image">
      <img src="/images/invitation-card.png?v=2" alt={`${INVITATION.couple.first} & ${INVITATION.couple.second} wedding invitation`} draggable={false} />
      {guestName && (
        <p className="card-guest-line" style={{ fontSize: `${Math.min(3.4, 58 / guestName.length)}cqw` }}>
          {guestName}
        </p>
      )}
      <button
        type="button"
        className="card-rsvp-hit"
        onClick={onRsvp}
        disabled={!onRsvp}
        tabIndex={onRsvp ? 0 : -1}
        aria-label="RSVP"
      />
    </div>
  );
}

export default function WeddingInvitation() {
  const [stage, setStage] = useState<Stage>(0);
  const timers = useRef<number[]>([]);
  const guestName = readGuestName();
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  const playMusic = () => {
    const el = audio.current;
    if (!el) return;
    el.volume = 1; // gentle level is baked into the clip, since iOS ignores volume
    el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) playMusic();
    else {
      el.pause();
      setPlaying(false);
    }
  };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => {
    if (stage !== 0) return;
    if (audio.current?.paused) playMusic();
    setStage(1);
    timers.current = [
      window.setTimeout(() => setStage(2), 2000),
    ];
  };

  const replay = () => {
    timers.current.forEach(clearTimeout);
    setRsvpOpen(false);
    setStage(0);
  };

  const opened = stage >= 1;
  const done = stage === 2;

  return (
    <MotionConfig reducedMotion="user">
      <main className="scene">
        <audio ref={audio} src={SONG} loop preload="auto" />
        {opened && (
          <button
            type="button"
            className="music-btn"
            onClick={toggleMusic}
            aria-label={playing ? "Pause music" : "Play music"}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 18V5l11-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="17" cy="16" r="3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 18V5l11-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="17" cy="16" r="3" />
                <path d="M3 3l18 18" />
              </svg>
            )}
          </button>
        )}
        <motion.div
          className="greeting"
          animate={{ opacity: opened ? 0 : 1, y: opened ? -16 : 0 }}
          transition={{ duration: 0.5 }}
        >
          {guestName && <p className="greeting-name">Dear {guestName}</p>}
          <p className="greeting-sub">You are invited</p>
        </motion.div>

        <motion.div
          className="envelope"
          animate={{ y: "0%", scale: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <motion.div
            className="env-back"
            initial={false}
            animate={{ opacity: done ? 0 : 1 }}
            transition={ENVELOPE_FADE}
          />

          {/* The card lies in the middle; the flaps fold away from it on all four sides */}
          <motion.div
            className="card"
            style={{ zIndex: done ? 6 : 2 }}
            animate={{ scale: done ? 1.06 : 1 }}
            transition={{ duration: done ? 1.1 : 0, ease: EASE_OUT }}
          >
            <Card guestName={guestName} onRsvp={done ? () => setRsvpOpen(true) : undefined} />
          </motion.div>

          {FLAPS.map(({ side, path, origin, rotate, z, delay }) => (
            <motion.div
              key={side}
              className="env-flap"
              style={{ ...origin, transformPerspective: 1400, zIndex: z }}
              initial={false}
              animate={{ rotateX: 0, rotateY: 0, ...(opened && rotate), opacity: done ? 0 : 1 }}
              transition={{ duration: FLAP_TIME, ease: EASE, delay: opened ? delay : 0, opacity: ENVELOPE_FADE }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="env-flap-shape">
                {/* turns to the lighter inside colour as it passes edge-on */}
                <motion.path
                  d={path}
                  initial={false}
                  animate={{ fill: opened ? "#3a2621" : "#271816" }}
                  transition={{ duration: 0.1, delay: (opened ? delay : 0) + FLAP_TIME / 2 - 0.05 }}
                />
              </svg>
              {side === "top" && (
                <motion.div
                  className="env-seal gold-monogram"
                  animate={{ opacity: opened ? 0 : 1 }}
                  transition={{ duration: 0.25, delay: opened ? 0.2 : 0.6 }}
                >
                  <Monogram />
                </motion.div>
              )}
            </motion.div>
          ))}

          {stage === 0 && (
            <button type="button" className="env-hit" onClick={open} aria-label="Open the invitation" />
          )}
        </motion.div>

        <motion.div
          className="footer"
          animate={{ opacity: stage === 1 ? 0 : 1 }}
          transition={{ duration: 0.5, delay: done ? 0.6 : 0 }}
        >
          {done ? (
            <div className="footer-actions">
              <button type="button" className="rsvp-btn" onClick={() => setRsvpOpen(true)}>
                RSVP
              </button>
              <button type="button" className="link-btn" onClick={replay}>
                Close invitation
              </button>
            </div>
          ) : (
            <button type="button" className="link-btn pulse" onClick={open}>
              Tap to open
            </button>
          )}
        </motion.div>
        <AnimatePresence>
          {rsvpOpen && <RsvpForm defaultName={guestName ?? ""} onClose={() => setRsvpOpen(false)} />}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
