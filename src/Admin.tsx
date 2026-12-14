import React, { useEffect, useState } from "react";
import { INVITATION } from "./invitation";

const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
type Prefix = (typeof PREFIXES)[number];

const STORAGE_KEY = "generatedLinks";

interface GeneratedLink {
  id: string;
  prefix: string;
  guestName: string;
  displayName?: string;
  url: string;
  createdAt: string;
}

/* "Dear" is only a greeting style: the message already starts with "Dear", so it adds nothing to the name */
function buildDisplayName(prefix: string, name: string): string {
  switch (prefix) {
    case "Family":
      return `${name} and Family`;
    case "Dear":
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

function buildLink(displayName: string): string {
  return `${window.location.origin}/${encodeURIComponent(displayName)}`;
}

function buildMessage(displayName: string, link: string): string {
  const { first, second } = INVITATION.couple;
  return [
    `Dear ${displayName},`,
    "",
    "Some moments are even more special when shared with the people we hold close to our hearts. 🤍",
    "",
    "As we begin our forever, it would make us so happy to have you there celebrating with us. 💍",
    "",
    "Please find our invitation here:",
    link,
    "",
    "With all our love,",
    `${first} & ${second} 💕`,
  ].join("\n");
}

function loadLinks(): GeneratedLink[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveLinks(links: GeneratedLink[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
  } catch {
    /* storage unavailable: the history just won't persist */
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers that block the async clipboard API
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<{ displayName: string; link: string; message: string } | null>(null);
  const [links, setLinks] = useState<GeneratedLink[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setLinks(loadLinks());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const name = guestName.trim().replace(/\s+/g, " ");
  const previewName = name ? buildDisplayName(prefix, name) : "";

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const displayName = buildDisplayName(prefix, name);
    const link = buildLink(displayName);
    setGenerated({ displayName, link, message: buildMessage(displayName, link) });

    const entry: GeneratedLink = {
      id: crypto.randomUUID(),
      prefix,
      guestName: name,
      displayName,
      url: link,
      createdAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const next = [entry, ...links.filter((l) => l.url !== link)];
    setLinks(next);
    saveLinks(next);
  };

  // Editing the inputs makes the generated link stale, so copying waits for a new one
  const updatePrefix = (value: Prefix) => {
    setPrefix(value);
    setGenerated(null);
  };
  const updateName = (value: string) => {
    setGuestName(value);
    setGenerated(null);
  };

  const copy = async (text: string, label: string) => {
    setToast((await copyText(text)) ? label : "Copy failed, please copy manually");
  };

  const handleDelete = (id: string) => {
    const next = links.filter((l) => l.id !== id);
    setLinks(next);
    saveLinks(next);
  };

  const entryMessage = (l: GeneratedLink) =>
    buildMessage(l.displayName ?? buildDisplayName(l.prefix, l.guestName), l.url);

  const inputClass =
    "w-full bg-ivory border border-gold/40 rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-gold/25 focus:border-gold transition-all";
  const secondaryBtn =
    "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gold/50 bg-ivory text-gold-deep font-semibold transition-colors hover:bg-gold-pale/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-ivory";

  return (
    // The site locks html/body scrolling (the invitation scrolls inside <main>), so this page scrolls itself
    <div className="h-[100dvh] overflow-y-auto overscroll-contain bg-paper py-10 md:py-14 px-4 font-sans text-ink">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="text-center">
          <p className="text-sm tracking-[0.25em] uppercase text-gold-deep/70">Admin</p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-ink">Invitation Link Generator</h1>
          <p className="mt-1 text-ink/60">
            {INVITATION.couple.first} &amp; {INVITATION.couple.second}
          </p>
        </header>

        {/* Generator */}
        <form onSubmit={handleGenerate} className="bg-ivory/80 rounded-2xl border border-gold/30 shadow-sm p-5 md:p-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-2 block">
              <span className="text-sm font-semibold text-ink/70">Select Prefix</span>
              <select value={prefix} onChange={(e) => updatePrefix(e.target.value as Prefix)} className={inputClass}>
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2 block sm:col-span-2">
              <span className="text-sm font-semibold text-ink/70">Guest Name</span>
              <input
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => updateName(e.target.value)}
                className={`${inputClass} placeholder:text-ink/35`}
                required
              />
            </label>
          </div>

          {previewName && (
            <p className="text-sm text-ink/60">
              Shown as: <span className="font-semibold text-gold-deep">{previewName}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={!name}
            className="w-full btn-gold text-ivory font-semibold py-3.5 rounded-xl active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate Link
          </button>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.link, "Link copied!")}
              className={secondaryBtn}
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.message, "Message copied!")}
              className={secondaryBtn}
            >
              Copy Full Message
            </button>
          </div>
        </form>

        {/* Result + message preview */}
        {generated && (
          <section className="bg-ivory/80 rounded-2xl border border-gold/30 shadow-sm p-5 md:p-7 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-ink/70 mb-2">Generated Link</h2>
              <a
                href={generated.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all rounded-xl bg-gold-pale/40 border border-gold/30 px-4 py-3 text-gold-deep font-medium hover:underline"
              >
                {generated.link}
              </a>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink/70 mb-2">Message Preview</h2>
              <pre className="whitespace-pre-wrap break-words rounded-xl bg-white/70 border border-gold/20 px-4 py-4 font-sans text-ink leading-relaxed">
                {generated.message}
              </pre>
            </div>
          </section>
        )}

        {/* History */}
        <section className="bg-ivory/80 rounded-2xl border border-gold/30 shadow-sm p-5 md:p-7">
          <h2 className="text-lg font-bold text-ink mb-4">Recently Generated</h2>
          {links.length === 0 ? (
            <p className="text-center py-6 text-ink/45 text-sm">No links generated yet.</p>
          ) : (
            <ul className="space-y-3">
              {links.map((l) => (
                <li
                  key={l.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-gold/20 bg-white/60"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">{l.displayName ?? `${l.prefix} ${l.guestName}`}</p>
                    <p className="text-xs text-ink/50 mt-0.5">{l.createdAt.replace(",", "")}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => copy(l.url, "Link copied!")}
                      className="px-3 py-2 text-sm font-medium rounded-lg border border-gold/40 text-gold-deep hover:bg-gold-pale/50"
                    >
                      Link
                    </button>
                    <button
                      onClick={() => copy(entryMessage(l), "Message copied!")}
                      className="px-3 py-2 text-sm font-medium rounded-lg border border-gold/40 text-gold-deep hover:bg-gold-pale/50"
                    >
                      Message
                    </button>
                    <button
                      onClick={() => handleDelete(l.id)}
                      title="Delete"
                      aria-label="Delete"
                      className="px-2.5 py-2 text-sm rounded-lg text-ink/40 hover:text-red-600 hover:bg-red-50"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-ink text-ivory text-sm shadow-lg transition-all duration-300 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
