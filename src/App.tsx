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

function Monogram({ className = "" }: { className?: string }) {
  const [a, r] = INVITATION.couple.monogram;
  return (
    <span className={`monogram ${className}`} aria-hidden="true">
      <span className="monogram-a">{a}</span>
      <span className="monogram-r">{r}</span>
    </span>
  );
}

function Card({ guestName, onRsvp }: { guestName: string | null; onRsvp?: () => void }) {
  const { couple, parents, date, ceremony, reception, rsvp } = INVITATION;
  return (
    <div className="card-paper">
      <span className="big-letter big-a" aria-hidden="true">{couple.monogram[0]}</span>
      <span className="big-letter big-r" aria-hidden="true">{couple.monogram[1]}</span>
      <span className="big-amp" aria-hidden="true">&amp;</span>

      <div className="card-parents">
        <p>{parents[0][0]}</p>
        <p>{parents[0][1]}</p>
        <p className="card-small">together with</p>
        <p>{parents[1][0]}</p>
        <p>{parents[1][1]}</p>
        {guestName ? (
          <>
            <p className="card-small">request the pleasure of the company of</p>
            <p className="card-guest">{guestName}</p>
          </>
        ) : (
          <p className="card-small">request the pleasure of your presence</p>
        )}
        <p className="card-small">to celebrate the marriage of their children</p>
      </div>

      <h1 className="card-names">
        <span>{couple.first}</span>
        <span className="card-names-amp">&amp;</span>
        <span>{couple.second}</span>
      </h1>

      <div className="card-details">
        <p>
          {date.weekday}, {date.day}
          <sup>{date.daySuffix}</sup> {date.monthYear}
        </p>
        <p>Ceremony – {ceremony.time}</p>
        <p>{ceremony.place}</p>
        <p>Reception – {reception.time}</p>
        <p>At {reception.hall}</p>
        <p className="card-venue">{reception.venue}</p>
      </div>

      <button
        type="button"
        className="card-rsvp"
        onClick={onRsvp}
        disabled={!onRsvp}
        tabIndex={onRsvp ? 0 : -1}
      >
        <span className="card-rsvp-link">RSVP here</span>
        <br />
        {rsvp}
      </button>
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
          animate={done || !opened ? { y: "0%", scale: 1 } : { y: "23%", scale: 0.78 }}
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
                <path d="M0,0 H100 V30 L57,92 Q50,101 43,92 L0,30 Z" />
              </svg>
              <motion.div
                className="env-seal"
                animate={{ opacity: opened ? 0 : 1 }}
                transition={{ duration: 0.25 }}
              >
                <Monogram />
              </motion.div>
            </motion.div>

            <div className="env-pocket">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="env-pocket-lines">
                <path d="M0,100 L50,46 L100,100 M2.5,3 V100 M97.5,3 V100" />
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
                  ? { y: "-58%", scale: 1 }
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
