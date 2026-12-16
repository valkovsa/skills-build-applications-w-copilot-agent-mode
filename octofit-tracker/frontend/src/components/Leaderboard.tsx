import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

const loadLeaderboard = () => getJson<Record<string, Record<string, unknown>[]>>('/api/leaderboard');

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      itemsKey="leaderboard"
      emptyText="No leaderboard rankings or scores found."
      renderItem={(entry) => `#${String(entry.rank)} ${String(entry.teamName)} — ${String(entry.totalPoints)} points`}
    />
  );
}
