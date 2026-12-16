import { CapabilityCard } from './CapabilityCard.js';
export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path="/api/workouts/suggestions/mona%40example.com"
      itemsKey="suggestions"
      emptyText="No workout suggestions found."
      renderItem={(workout) => `${String(workout.title)} — ${String(workout.reason ?? '')}`}
    />
  );
}
