# MicroMentor AI

Career intelligence for software developers. One Next.js server and one PostgreSQL database answer five questions: which skills you have, which a target role still needs, what to learn next, which project to build, and how close your reported skills are to that role.

Coverage is a weighted formula. It is an estimate, not a hiring decision. Resume text is untrusted data. A model is optional and only used to summarize a resume when `OPENAI_API_KEY` is set.

## Stack

This repository already had a Next.js app, so the API lives in that app at `/api/v1` instead of a second FastAPI process. A later mobile client can call the same routes. The browser uses an httpOnly session cookie. API clients can also send `Authorization: Bearer` with the `access_token` returned at sign-in.

Identity is an application `users` table. Supabase Auth is not wired in this build, so there is one account system rather than two.

## Setup

```bash
npm install
cp .env.example .env
```

Create an empty PostgreSQL database and set `DATABASE_URL`. If this machine still has the old mentoring-marketplace schema, point `DATABASE_URL` at a new database named `micromentor_ai`.

```bash
npm run db:push
npm run dev
```

The role and skill catalog is inserted the first time a signed-in page loads. `npm run db:seed` loads the same catalog explicitly.

Open `http://localhost:3000`.

## Product routes

| Route | Purpose |
| --- | --- |
| `/` | Product introduction |
| `/register`, `/login` | Email and password |
| `/onboarding` | Experience, target role, skills, weekly hours |
| `/dashboard` | Coverage, progress, next action |
| `/profile` | Profile and skill ratings |
| `/resume` | Private PDF or text upload and skill confirmation |
| `/skill-analysis` | Weighted gap report |
| `/roadmap` | Weekly tasks |
| `/projects` | Practice briefs and GitHub links |
| `/settings` | Hours, learning preference, free plan |

## Checks

```bash
npm test
npm run typecheck
```
