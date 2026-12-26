# Loop

**Your Campus. Your Community. Your Loop.**

Loop is a responsive social app designed for students at Capital University of Science and Technology (CUST), Islamabad. The public preview brings sample campus posts, stories, student profiles, and events into one interface.

> **Project status:** Loop opens directly as a read-only public preview. The frontend does not sign users in, load private workspaces, or write app data. The previous storage endpoints remain protected and are no longer called by the frontend.

[Getting started](#getting-started) · [Architecture](#architecture) · [API](#api) · [Verification](#verification) · [Troubleshooting](#troubleshooting)

## Features

| Area | What you can do |
| --- | --- |
| Feed and Explore | Browse and filter sample posts, search topics, and read sample comments. |
| Posts and stories | View sample text, photos, videos, and stories with playback controls. |
| Profiles and discovery | Browse sample students by department, semester, or interest. |
| Campus events | Browse sample upcoming events. |

Posting, following, reactions, messages, account settings, and RSVPs are not available in the public preview.

## Getting started

Use Node.js 22 and pnpm 10.34.3, as specified in [`.mise.toml`](.mise.toml). No backend credentials are required for the public frontend.

### Run locally

From the project root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. The default development port is `8443`. In Figma Make, the preview server starts automatically.

### Build and preview

```sh
pnpm build
pnpm preview
```

The production build is written to `dist/`. On a static host, configure a fallback to `index.html` for client-side routes such as `/explore` and `/profile/0`. The Edge Function is not required for this frontend.

## Architecture

The frontend uses Vite, React, React Router, Context, Tailwind CSS, Motion, and Lucide. It renders sample data and bundled assets without accessing Supabase or MongoDB.

The optional [legacy backend](MONGODB_SETUP.md) uses a Supabase Edge Function (Hono) to verify Supabase user sessions before accessing MongoDB. MongoDB stores private account state in `workspaces` and attachments in GridFS (`fs.files` and `fs.chunks`). Existing records and server-side authorization are unchanged. Never expose server secrets in the frontend.

### Project map

| Path | Responsibility |
| --- | --- |
| [`src/App.jsx`](src/App.jsx) | Route definitions and page loading |
| [`src/context.jsx`](src/context.jsx) | Read-only preview state and story expiration |
| [`src/pages/`](src/pages/) | Public screens plus retained account screen source |
| [`src/components/`](src/components/) | Navigation, post cards, media players, forms, and dialogs |
| [`src/data.js`](src/data.js) | Sample profiles, posts, events, and notifications |
| [`supabase/functions/server/`](supabase/functions/server/) | Edge Function, MongoDB connection, and storage routes |

## API

Legacy backend only; the public client does not call these routes. Base path: `/functions/v1/make-server-7398d7f8`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check that the function responds. This does not test MongoDB. |
| `GET` | `/workspace` | Read the signed-in account’s state and revision. |
| `PUT` | `/workspace` | Create or update the workspace using the expected revision. |
| `PUT` | `/media/:key` | Upload a video or chat attachment. |
| `GET` | `/media/:key` | Retrieve media belonging to the signed-in account. |
| `DELETE` | `/media/:key` | Remove the account’s media for that key. |

Workspace and media endpoints require a valid user session. An authenticated API caller must supply the Supabase user’s bearer token. The server does not accept a client-supplied owner ID.

## Verification

1. Open the public frontend and confirm the feed appears without any login prompt.
2. Use Explore, student filters, and the events page; check that sample media plays.
3. Open a profile directly and refresh to verify routing. Private routes such as `/messages` are not available from the public frontend.

## Troubleshooting

- If a direct link returns a host-level `404`, configure the static host to serve `index.html` for frontend routes.
- For errors from the separate legacy storage service, see [MongoDB setup](MONGODB_SETUP.md). Redact credentials, tokens, and personal information before sharing logs.
