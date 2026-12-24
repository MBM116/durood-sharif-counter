import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Header({ years, year, onSelect, onAddYear, saving }) {
  const [open, setOpen] = useState(false);
  const [newYear, setNewYear] = useState("");
  const [error, setError] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const submit = () => {
    const y = Number(newYear);
    if (!Number.isInteger(y) || y < 1900 || y > 2200) {
      setError("Enter a year between 1900 and 2200.");
      return;
    }
    if (years.includes(y)) {
      setError("That year already exists.");
      return;
    }
    setError("");
    onAddYear(y);
    setNewYear("");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="backdrop-blur-xl bg-ink-900/70 border-b border-gold/15">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-4 flex items-center gap-4 flex-wrap">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-gold-light via-gold to-gold-dark grid place-items-center shadow-gold">
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 text-ink-900"
                fill="currentColor"
              >
                <path d="M12 2.2l2.7 6.3 6.8.6-5.2 4.5 1.6 6.6L12 16.7 6.1 20.2l1.6-6.6L2.5 9.1l6.8-.6L12 2.2z" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-gold-dark">
                DUROOD SHARIF
              </h1>
              <p className="text-[10px] tracking-[0.35em] text-white/40 uppercase">
                Counter Calculator
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-4">
            {/* saving indicator */}
            <AnimatePresence>
              {saving && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hidden sm:flex items-center gap-2 text-[11px] uppercase tracking-widest text-gold/70"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                  Saving
                </motion.span>
              )}
            </AnimatePresence>

            {/* Year selector */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setOpen((o) => !o)}
                className="group flex items-center gap-3 rounded-xl border border-gold/25 bg-white/[0.03] hover:border-gold/50 hover:bg-white/[0.06] transition px-4 py-2"
              >
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                  Year
                </span>
                <span className="font-display text-lg text-gold tabular-nums">
                  {year ?? "—"}
                </span>
                <svg
                  viewBox="0 0 20 20"
                  className={`w-4 h-4 text-gold/70 transition-transform ${open ? "rotate-180" : ""}`}
                  fill="currentColor"
                >
                  <path d="M5.5 7.5L10 12l4.5-4.5L16 9l-6 6-6-6 1.5-1.5z" />
                </svg>
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-72 rounded-2xl border border-gold/20 bg-ink-800/95 backdrop-blur-xl p-3 shadow-2xl"
                  >
                    <p className="px-1 pb-2 text-[10px] uppercase tracking-[0.25em] text-white/35">
                      Saved Years
                    </p>
                    <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto scroll-slim pr-1">
                      {years.map((y) => (
                        <button
                          key={y}
                          onClick={() => {
                            onSelect(y);
                            setOpen(false);
                          }}
                          className={`rounded-lg py-2 text-sm font-medium tabular-nums transition ${
                            y === year
                              ? "bg-gradient-to-br from-gold-light via-gold to-gold-dark text-ink-900 shadow-gold"
                              : "bg-white/5 text-white/70 hover:bg-white/10"
                          }`}
                        >
                          {y}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 border-t border-white/10 pt-3">
                      <p className="px-1 pb-2 text-[10px] uppercase tracking-[0.25em] text-white/35">
                        Add New Year
                      </p>
                      <div className="flex gap-2">
                        <input
                          value={newYear}
                          onChange={(e) =>
                            setNewYear(
                              e.target.value.replace(/\D/g, "").slice(0, 4),
                            )
                          }
                          onKeyDown={(e) => e.key === "Enter" && submit()}
                          placeholder="e.g. 2028"
                          inputMode="numeric"
                          className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm tabular-nums outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/20 transition"
                        />
                        <button
                          onClick={submit}
                          className="rounded-lg bg-gradient-to-br from-gold-light via-gold to-gold-dark px-4 py-2 text-ink-900 text-sm font-semibold hover:brightness-110 transition"
                        >
                          Add
                        </button>
                      </div>
                      {error && (
                        <p className="text-rose-400 text-xs mt-2">{error}</p>
                      )}
                      <p className="text-[10px] text-white/30 mt-2 leading-relaxed">
                        A new year starts empty and is fully isolated from other
                        years.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
