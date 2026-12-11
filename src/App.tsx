import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

import { INVITATION } from "./invitation";
import RsvpForm from "./Rsvp";
import "./envelope.css";

/* 0 = sealed, 1 = flap opening, 2 = card rising, 3 = card out in front */
type Stage = 0 | 1 | 2 | 3;

const EASE = [0.65, 0, 0.35, 1] as const;
const SONG = "/music/a-thousand-years.mp3";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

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
  const { couple, parents, date, ceremony, reception, rsvp } = INVITATION;
  return (
    <div className="card-paper card-image">
      <img src="/images/invitation-card.png" alt={`${INVITATION.couple.first} & ${INVITATION.couple.second} wedding invitation`} draggable={false} />
      {guestName && <span className="sr-only">Dear {guestName}</span>}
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
    el.volume = 0.6;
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
      window.setTimeout(() => setStage(2), 900),
      window.setTimeout(() => setStage(3), 2300),
    ];
  };

  const replay = () => {
    timers.current.forEach(clearTimeout);
    setRsvpOpen(false);
    setStage(0);
  };

  const opened = stage >= 1;
  const done = stage === 3;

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
          {/* Envelope body: slides away once the card is out */}
          <motion.div
            className="env-body"
            animate={done ? { y: "115%", opacity: 0 } : { y: "0%", opacity: 1 }}
            transition={{ duration: done ? 0.8 : 0, ease: [0.5, 0, 0.75, 0] }}
          >
            <div className="env-back" />

            <motion.div
              className="env-flap"
              style={{ originY: 0, transformPerspective: 1400, zIndex: stage >= 2 ? 0 : 4 }}
              animate={{ rotateX: opened ? 180 : 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="env-flap-shape">
                <path d="M0,0 H100 L51.5,97 Q50,100 48.5,97 Z" />
              </svg>
              <motion.div
                className="env-seal gold-monogram"
                animate={{ opacity: opened ? 0 : 1 }}
                transition={{ duration: 0.25 }}
              >
                <Monogram />
              </motion.div>
            </motion.div>

            <div className="env-pocket">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="env-pocket-lines">
                <path d="M0,100 L50,59 L100,100" />
              </svg>
            </div>
          </motion.div>

          {/* The card: rises out of the pocket, then comes to the front */}
          <motion.div
            className="card"
            style={{ zIndex: done ? 6 : 2 }}
            animate={
              done
                ? { y: "0%", scale: 1.06 }
                : stage === 2
                  ? { y: "-22%", scale: 1 }
                  : { y: "0%", scale: 1 }
            }
            transition={
              done
                ? { duration: 1.2, ease: EASE_OUT }
                : { duration: stage === 2 ? 1.2 : 0, ease: EASE }
            }
          >
            <Card guestName={guestName} onRsvp={done ? () => setRsvpOpen(true) : undefined} />
          </motion.div>

          {stage === 0 && (
            <button type="button" className="env-hit" onClick={open} aria-label="Open the invitation" />
          )}
        </motion.div>

        <motion.div
          className="footer"
          animate={{ opacity: stage === 1 || stage === 2 ? 0 : 1 }}
          transition={{ duration: 0.5, delay: done ? 1 : 0 }}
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
