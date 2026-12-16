import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

const loadSuggestions = () => getJson<Record<string, Record<string, unknown>[]>>('/api/workouts/suggestions/mona%40example.com');

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadSuggestions}
      itemsKey="suggestions"
      emptyText="No workout suggestions found."
      renderItem={(workout) => `${String(workout.title)} — ${String(workout.reason ?? '')}`}
    />
  );
}
