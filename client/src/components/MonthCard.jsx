import { motion } from "framer-motion";

export default function MonthCard({
  index,
  name,
  monthIndex,
  year,
  counterId,
  days,
  counts,
  drafts,
  total,
  maxTotal,
  onChange,
  onBlur,
}) {
  const dayList = Array.from({ length: days }, (_, i) => i + 1);
  const barPct = maxTotal > 0 ? Math.min(100, (total / maxTotal) * 100) : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: index * 0.035,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-ink-700/80 to-ink-800/80 backdrop-blur-xl overflow-hidden shadow-xl"
    >
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gold/10 blur-3xl" />

      <header className="relative px-4 py-3 border-b border-white/10">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display tracking-[0.18em] text-gold-light text-[13px]">
            {name.toUpperCase()}
          </h3>
          <span className="text-[10px] text-white/35 tabular-nums">{year}</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.25em] text-white/35">
            Total
          </span>
          <span className="font-display text-lg text-gold tabular-nums">
            {total.toLocaleString()}
          </span>
        </div>
        <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light"
            initial={{ width: 0 }}
            animate={{ width: `${barPct}%` }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </div>
      </header>

      <div className="scroll-slim max-h-[340px] overflow-y-auto px-3 py-2">
        {dayList.map((d) => {
          const key = `${monthIndex + 1}-${d}`;
          const draftKey = `${counterId}:${key}`;
          const date = new Date(year, monthIndex, d);
          const weekday = date.toLocaleDateString("en-US", {
            weekday: "short",
          });
          const value =
            drafts[draftKey] ?? (counts[key] ? String(counts[key]) : "");

          return (
            <div
              key={d}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-2 px-2 py-[3px] rounded-lg hover:bg-white/[0.04] transition"
            >
              <span className="w-5 text-right text-[11px] tabular-nums text-white/30">
                {String(d).padStart(2, "0")}
              </span>
              <span className="text-[11px] text-white/45">{weekday}</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="—"
                aria-label={`${name} ${d} count`}
                value={value}
                onChange={(e) =>
                  onChange(counterId, monthIndex + 1, d, e.target.value)
                }
                onBlur={() => onBlur(counterId, monthIndex + 1, d)}
                className="w-20 rounded-md bg-white/[0.06] border border-white/10 px-2 py-1 text-right text-sm tabular-nums text-gold-light outline-none focus:border-gold/70 focus:bg-white/[0.1] focus:ring-2 focus:ring-gold/20 transition"
              />
            </div>
          );
        })}
      </div>
    </motion.article>
  );
}
