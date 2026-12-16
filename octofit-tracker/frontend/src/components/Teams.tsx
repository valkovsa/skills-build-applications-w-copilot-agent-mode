import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

const loadTeams = () => getJson<Record<string, Record<string, unknown>[]>>('/api/teams');

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      itemsKey="teams"
      emptyText="No teams found."
      renderItem={(team) => {
        const members = Array.isArray(team.members) ? team.members.join(', ') : '';
        return `${String(team.name)}${members ? ` — ${members}` : ''}`;
      }}
    />
  );
}
