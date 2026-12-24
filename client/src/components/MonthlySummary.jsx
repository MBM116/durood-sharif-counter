import { motion } from "framer-motion";
import { MONTHS } from "../constants";

export default function MonthlySummary({
  counters,
  monthlyByCounter,
  counterGrandTotals,
  monthlyGrandTotals,
  grandTotal,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/10 bg-ink-800/60 backdrop-blur-xl overflow-hidden"
    >
      <div className="overflow-x-auto scroll-slim">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="sticky left-0 z-10 bg-ink-800 px-4 py-3 text-left text-[10px] uppercase tracking-[0.25em] text-white/40 font-medium">
                Month
              </th>
              {counters.map((c) => (
                <th
                  key={c.id}
                  className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.25em] text-gold-light/80 font-medium whitespace-normal break-words leading-snug max-w-[180px] align-bottom"
                  title={c.name}
                >
                  {c.name}
                </th>
              ))}
              <th className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.25em] text-gold font-medium whitespace-nowrap">
                Monthly Total
              </th>
            </tr>
          </thead>
          <tbody>
            {MONTHS.map((name, i) => (
              <tr
                key={name}
                className="border-b border-white/[0.05] hover:bg-white/[0.02] transition"
              >
                <td className="sticky left-0 z-10 bg-ink-800 px-4 py-2.5 text-white/70 text-[13px]">
                  {name}
                </td>
                {counters.map((c) => (
                  <td
                    key={c.id}
                    className="px-4 py-2.5 text-right tabular-nums text-white/75"
                  >
                    {((monthlyByCounter[c.id] || [])[i] || 0).toLocaleString()}
                  </td>
                ))}
                <td className="px-4 py-2.5 text-right tabular-nums text-gold font-medium">
                  {monthlyGrandTotals[i].toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gradient-to-r from-gold/10 via-gold/5 to-transparent">
              <td className="sticky left-0 z-10 bg-ink-800 px-4 py-3 text-[11px] uppercase tracking-[0.25em] text-gold-light font-medium">
                Total
              </td>
              {counters.map((c) => (
                <td
                  key={c.id}
                  className="px-4 py-3 text-right tabular-nums font-display text-gold-light"
                >
                  {(counterGrandTotals[c.id] || 0).toLocaleString()}
                </td>
              ))}
              <td className="px-4 py-3 text-right tabular-nums font-display text-gold text-lg">
                {grandTotal.toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </motion.div>
  );
}
