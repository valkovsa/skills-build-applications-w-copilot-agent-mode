import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string) {
  return Object.assign(new Error(message), { status: 404 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw badRequest('Invalid activity');

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || !type.trim()
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes < 1
  ) {
    throw badRequest('Invalid activity');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw badRequest('Invalid user or team ID');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).select('_id').lean(),
    Team.findById(teamId).select('_id').lean(),
  ]);
  if (!user) throw notFound('User not found');
  if (!team) throw notFound('Team not found');

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toJSON();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw badRequest('Invalid team');

  const { name, mascot, members = [] } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (typeof name !== 'string' || !name.trim()) throw badRequest('Team name is required');
  if (typeof mascot !== 'string' || !mascot.trim()) throw badRequest('Team mascot is required');
  if (!Array.isArray(members)) throw badRequest('Team members must be an array');

  const memberIds: mongoose.Types.ObjectId[] = [];
  for (const memberId of members) {
    if (typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId)) {
      throw badRequest('Invalid team member ID');
    }
    memberIds.push(new mongoose.Types.ObjectId(memberId));
  }
  if (memberIds.length > 0) {
    const existingMembers = await User.find({ _id: { $in: memberIds } }).select('_id').lean();
    if (existingMembers.length !== memberIds.length) throw notFound('Team member not found');
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });
  if (memberIds.length > 0) {
    await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  }
  return team.toJSON();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);

  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).select('_id name').lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));

  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()),
      totalPoints: entry.totalPoints,
    }))
    .filter((entry): entry is { teamName: string; totalPoints: number } => typeof entry.teamName === 'string')
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  if (typeof userEmail !== 'string' || !userEmail.trim()) {
    throw notFound('User not found');
  }

  const user = await User.findOne({ email: decodeURIComponent(userEmail).trim() }).lean();
  if (!user) throw notFound('User not found');

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1, _id: -1 })
    .lean();

  const activityToFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const focus = recentActivity?.type
    ? activityToFocus[String(recentActivity.type).toLowerCase()] ?? user.fitnessGoal
    : user.fitnessGoal;

  if (!focus) {
    const fallback = await Workout.find().limit(1).lean();
    return fallback.map((workout) => ({
      ...workout,
      reason: 'Suggested as a general activity recommendation.',
    }));
  }

  const matching = await Workout.find({ focus }).lean();
  if (matching.length > 0) {
    return matching.map((workout) => ({
      ...workout,
      reason: recentActivity
        ? `Matches your recent ${String(recentActivity.type).toLowerCase()} activity and ${focus} focus.`
        : `Matches your ${focus} fitness goal.`,
    }));
  }

  const fallback = await Workout.find().limit(1).lean();
  return fallback.map((workout) => ({
    ...workout,
    reason: `Matches your ${focus} fitness goal or recent activity pattern.`,
  }));
}

export { User };
