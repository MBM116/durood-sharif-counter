import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function CounterTabs({
  counters,
  activeId,
  year,
  onSelect,
  onAdd,
  onDelete,
  totals,
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
    setAdding(false);
  };

  const cancel = () => {
    setAdding(false);
    setName("");
  };

  const deleteTarget = counters.find((c) => c.id === confirmDelete);

  return (
    <div className="flex items-start gap-2 flex-wrap">
      {counters.map((c) => {
        const isActive = c.id === activeId;
        return (
          <motion.div
            key={c.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative max-w-full"
          >
            <button
              onClick={() => onSelect(c.id)}
              className={`group flex items-center gap-2 rounded-xl border px-4 py-2.5 transition max-w-full text-left ${
                isActive
                  ? "border-gold/60 bg-gradient-to-br from-gold-light/20 via-gold/10 to-gold-dark/20 shadow-gold"
                  : "border-white/10 bg-white/[0.03] hover:border-gold/30 hover:bg-white/[0.06]"
              }`}
            >
              {/* Wrap-capable name span */}
              <span
                className={`font-display tracking-[0.12em] text-sm leading-snug text-left whitespace-normal break-words min-w-0 ${
                  isActive ? "text-gold-light" : "text-white/70"
                }`}
              >
                {c.name}
              </span>

              {/* Never shrink — stay visible next to wrapped name */}
              <span
                className={`text-[11px] tabular-nums shrink-0 ${
                  isActive ? "text-gold/70" : "text-white/35"
                }`}
              >
                {(totals[c.id] || 0).toLocaleString()}
              </span>

              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDelete(c.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    setConfirmDelete(c.id);
                  }
                }}
                className="ml-1 shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 transition text-white/30 hover:text-rose-400 cursor-pointer"
                aria-label={`Delete ${c.name} from ${year}`}
                title={`Delete ${c.name} from ${year}`}
              >
                <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
                  <path
                    d="M6 6l8 8M14 6l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </button>
          </motion.div>
        );
      })}

      <AnimatePresence mode="popLayout">
        {adding ? (
          <motion.div
            key="add-form"
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 rounded-xl border border-gold/40 bg-white/[0.05] px-2 py-1.5 max-w-full"
          >
            <textarea
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
                if (e.key === "Escape") cancel();
              }}
              placeholder="e.g. Astaghfar · Shift+Enter for new line"
              rows={1}
              maxLength={2000}
              className="bg-transparent px-2 py-1 text-sm text-gold-light outline-none w-56 sm:w-72 min-w-0 placeholder:text-white/30 resize-none overflow-hidden leading-snug whitespace-pre-wrap break-words"
            />
            <button
              onClick={submit}
              className="rounded-lg bg-gradient-to-br from-gold-light via-gold to-gold-dark text-ink-900 text-xs font-semibold px-3 py-1.5 hover:brightness-110 transition shrink-0"
            >
              Add
            </button>
            <button
              onClick={cancel}
              className="rounded-lg bg-white/5 text-white/60 text-xs px-3 py-1.5 hover:bg-white/10 transition shrink-0"
            >
              Cancel
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="add-btn"
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 rounded-xl border border-dashed border-gold/30 px-4 py-2.5 text-sm text-gold/70 hover:border-gold/60 hover:text-gold hover:bg-gold/5 transition"
          >
            <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor">
              <path d="M9 4h2v5h5v2h-5v5H9v-5H4V9h5V4z" />
            </svg>
            Add Counter
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && deleteTarget && (
          <motion.div
            key="confirm-delete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-rose-400/30 bg-ink-800 p-6 shadow-2xl"
            >
              <h3 className="font-display text-lg text-white/90 mb-2">
                Delete Counter?
              </h3>
              <p className="text-sm text-white/60 mb-5 leading-relaxed break-words">
                This permanently removes{" "}
                <span className="text-gold uppercase font-semibold tracking-wide break-words">
                  {deleteTarget.name}
                </span>{" "}
                and all its saved counts from{" "}
                <span className="text-gold font-semibold tabular-nums">
                  {year}
                </span>
                . Other years are unaffected. You can add a new counter with the
                same name afterward.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="rounded-lg bg-white/5 px-4 py-2 text-sm text-white/70 hover:bg-white/10 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDelete(confirmDelete);
                    setConfirmDelete(null);
                  }}
                  className="rounded-lg bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/30 transition"
                >
                  Delete from {year}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
