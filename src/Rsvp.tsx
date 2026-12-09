import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";

import { INVITATION } from "./invitation";

const SCRIPT_URL: string = INVITATION.rsvpScriptUrl || import.meta.env.VITE_GOOGLE_SCRIPT_URL || "";

type Status = "idle" | "sending" | "success" | "error";

export default function RsvpForm({
  defaultName,
  onClose,
}: {
  defaultName: string;
  onClose: () => void;
}) {
  const [name, setName] = useState(defaultName);
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guests, setGuests] = useState("1");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      setStatus("error");
      return;
    }
    if (!SCRIPT_URL) {
      setError("RSVP is not connected yet. Please contact the couple directly.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: new URLSearchParams({
          action: "rsvp",
          name: name.trim(),
          attending,
          guests: attending === "yes" ? guests : "0",
          invitee: defaultName,
          userAgent: navigator.userAgent,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json().catch(() => ({ ok: true }))) as { ok?: boolean };
      if (data.ok === false) throw new Error("rejected");
      setStatus("success");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <motion.div
      className="rsvp-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="rsvp-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rsvp-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rsvp-paper">
          <button type="button" className="rsvp-close" onClick={onClose} aria-label="Close">
            ×
          </button>

          <h2 id="rsvp-title" className="rsvp-title">RSVP</h2>
          <p className="rsvp-sub">We would love to celebrate with you</p>

          {status === "success" ? (
            <div className="rsvp-done">
              <p className="rsvp-thanks">Thank you</p>
              <p>
                {attending === "yes"
                  ? "We can't wait to celebrate with you."
                  : "You will be missed. Thank you for letting us know."}
              </p>
              <button type="button" className="rsvp-submit" onClick={onClose}>
                Back to invitation
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="rsvp-form">
              <label className="rsvp-label">
                Name
                <input
                  className="rsvp-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </label>

              <div className="rsvp-choice" role="radiogroup" aria-label="Will you attend?">
                {(
                  [
                    ["yes", "Joyfully accept"],
                    ["no", "Regretfully decline"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={attending === value}
                    className={`rsvp-option ${attending === value ? "is-active" : ""}`}
                    onClick={() => setAttending(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {attending === "yes" && (
                <label className="rsvp-label">
                  Number of guests
                  <select className="rsvp-input" value={guests} onChange={(e) => setGuests(e.target.value)}>
                    {["1", "2", "3", "4", "5"].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {status === "error" && <p className="rsvp-error">{error}</p>}

              <button type="submit" className="rsvp-submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send reply"}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
