import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      itemsKey="leaderboard"
      emptyText="No leaderboard rankings or scores found."
      renderItem={(entry) => `#${String(entry.rank)} ${String(entry.teamName)} — ${String(entry.totalPoints)} points`}
    />
  );
}
