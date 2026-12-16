# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Build React routes for activities, teams, leaderboard, and workouts. Keep API fetching in the shared API client and presentation components responsible only for loading, rendering, empty, and error states.
- Logic tier decision: Implement Express route handlers that validate request data, call focused service functions, and return JSON with deliberate 4xx responses. Keep HTTP concerns out of Mongoose models and presentation components.
- Data tier decision: Define required Mongoose schemas and relationships, then seed representative users, teams, activities, and workouts through idempotent upserts while preserving unrelated existing records.
- Activity tracking approach: Validate user and team ObjectIds and references before creating an activity. Store the submitted user, team, type, and minutes plus computed positive points and the creation date; list activities with the same API response shape.
- Team management approach: Require a team name and mascot, default members to an empty array, and validate members as user ObjectIds. Reject team creation without a name with 400 and expose team members in list and create responses.
- Leaderboard approach: Aggregate activity points by team, sort totals from highest to lowest, assign 1-based ranks, and return `teamName`, `totalPoints`, and `rank`.
- Workout suggestions approach: Find a seeded user by email, use the most recent activity or the user's fitness goal to select matching workouts, and include a reason that names the matching pattern. Return a deliberate 404 for unknown emails.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Failing now: schema required-field validation for users, teams, activities, and workouts. A passing run confirms model shapes, seed coverage, relationships, and idempotent sentinel-preserving seeding.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Failing now: activity and team creation still return 501, leaderboard data is empty, and workout matching is not implemented. A passing run confirms validation, CRUD responses, leaderboard ordering, and email-based workout suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Failing now: route components are placeholders and do not implement loading, empty, error, or API data states. A passing run confirms route rendering, shared fetch behavior, accessibility states, and the Mona workout suggestion request.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Run after API and service changes. Failure means the Express, Mongoose, or TypeScript integration does not compile.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Run after presentation changes. Failure means React, routing, shared API types, or Vite integration does not compile or bundle.
