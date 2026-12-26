# Loop

**Your Campus. Your Community. Your Loop.**

Loop is a responsive social app designed for students at Capital University of Science and Technology (CUST), Islamabad. It brings campus posts, stories, student discovery, events, and conversations into one interface.

> **Project status:** Loop currently gives each signed-in account a private MongoDB workspace populated with sample students and content. Posts and messages do **not** reach other accounts. Email authentication does not verify CUST enrollment.

[Getting started](#getting-started) · [Architecture](#architecture) · [API](#api) · [Verification](#verification) · [Troubleshooting](#troubleshooting)

## Features

| Area | What you can do |
| --- | --- |
| Feed and Explore | Browse recent posts, filter by following or media type, search topics, like, comment, and save posts. |
| Posts and stories | Publish text, photos, and videos. View stories with playback controls and 24-hour expiration. |
| Profiles and discovery | Edit a profile, browse sample students, and filter by department, semester, or interests. |
| Messages | Search conversations, resize the desktop chat pane, reply, react, and attach photos or voice recordings. |
| Campus and settings | Browse events, manage RSVPs, review notifications, reduce motion, and sign out. |

## Getting started

### Prerequisites

- Node.js 22 and pnpm 10.34.3, as specified in [`.mise.toml`](.mise.toml).
- A connected Supabase project with email/password authentication enabled.
- A MongoDB database accessible from the Supabase Edge Function.

### 1. Configure authentication and storage

1. In Supabase Auth, enable email/password sign-up. Add the development and production origins to the allowed redirect URLs for email confirmation.
2. In MongoDB Atlas, create a database user with `readWrite` access to the application database. Configure network access for the **server running the Edge Function**, not just the developer’s computer.
3. Configure the following values in the Edge Function environment:

   | Name | Source |
   | --- | --- |
   | `MONGODB_URI` | Required server secret. Use the MongoDB driver connection URI, not an Atlas management API key. |
   | `MONGODB_DATABASE` | Optional database name. Defaults to `loop`. |
   | `SUPABASE_URL` | Provided by the hosted Supabase runtime. |
   | `SUPABASE_ANON_KEY` | Provided by the hosted Supabase runtime. |

4. Deploy [`supabase/functions/server/index.tsx`](supabase/functions/server/index.tsx) as `make-server-7398d7f8` from the connected project's Make settings. The function name must match the API path in [`src/lib/cloud.js`](src/lib/cloud.js).

The frontend reads public Supabase configuration from the generated `utils/supabase/info.tsx` file. **Never put the MongoDB URI, database password, or service-role key in frontend code, `VITE_*` variables, or Git.**

See [MongoDB setup](MONGODB_SETUP.md) for database access and deployment details.

### 2. Run locally

From the project root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. The default development port is `8443`. In Figma Make, the preview server starts automatically.

Choose **Create account**, use an email address you control, and confirm it if prompted. There are no preset credentials. The first authenticated visit creates the account workspace. Running Vite alone does not start MongoDB or deploy the Edge Function.

### 3. Build and preview

```sh
pnpm build
pnpm preview
```

The production build is written to `dist/`. On a static host, configure a fallback to `index.html` for client-side routes such as `/messages/3` and `/profile/0`. Deploy the Edge Function separately from the frontend.

## Architecture

```text
React client ── sign-up, sign-in, session ──▶ Supabase Auth
     │                                              ▲
     │ HTTPS + bearer token                         │ verify user
     ▼                                              │
Supabase Edge Function (Hono) ────────────────────────┘
     │
     └── MongoDB ── workspaces + GridFS
```

The React client uses Vite, React Router, Context, Tailwind CSS, Motion, and Lucide. The server verifies the Supabase access token and derives the workspace owner from the authenticated user ID. Supabase tables are not used for Loop application data.

MongoDB stores one `workspaces` document per account. Its `_id` is the Supabase user ID. The document contains profile data, posts, stories, interactions, messages, and preferences. A revision number prevents an older session from silently overwriting newer changes.

Uploaded videos and chat attachments use MongoDB GridFS (`fs.files` and `fs.chunks`). Post photos are embedded in the workspace, which has an **8 MB save limit**. A large photo can exceed the remaining workspace space even if it passes the upload form's file-size check.

### Project map

| Path | Responsibility |
| --- | --- |
| [`src/App.jsx`](src/App.jsx) | Route definitions and page loading |
| [`src/components/AccountGate.jsx`](src/components/AccountGate.jsx) | Authentication, session checks, and workspace initialization |
| [`src/context.jsx`](src/context.jsx) | Shared state, persistence, media access, and story expiration |
| [`src/pages/`](src/pages/) | Feed, Explore, profiles, messaging, settings, and other screens |
| [`src/components/`](src/components/) | Navigation, post cards, media players, forms, and dialogs |
| [`src/data.js`](src/data.js) | Sample profiles, posts, events, and notifications |
| [`src/lib/cloud.js`](src/lib/cloud.js) | Supabase client and authenticated API requests |
| [`supabase/functions/server/`](supabase/functions/server/) | Edge Function, MongoDB connection, and storage routes |

## API

Base path: `/functions/v1/make-server-7398d7f8`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check that the function responds. This does not test MongoDB. |
| `GET` | `/workspace` | Read the signed-in account’s state and revision. |
| `PUT` | `/workspace` | Create or update the workspace using the expected revision. |
| `PUT` | `/media/:key` | Upload a video or chat attachment. |
| `GET` | `/media/:key` | Retrieve media belonging to the signed-in account. |
| `DELETE` | `/media/:key` | Remove the account’s media for that key. |

Workspace and media endpoints require a valid user session. The client sends the Supabase project’s public API key and the user’s bearer token. The server does not accept a client-supplied owner ID.

## Verification

Use test accounts and non-sensitive content. The frontend build checks compilation, not live authentication or database connectivity.

1. Create account A, confirm the email if required, and sign in.
2. Edit the profile, create a short post, and refresh. Verify both changes remain.
3. Upload a small video or chat attachment. Sign out, sign back in, and verify playback.
4. Sign in with account B in a separate browser profile. Verify that account A’s private edits, posts, and messages are **not** visible.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Sign-up succeeds but sign-in fails | Confirm the email and check the Supabase Auth provider and redirect settings. |
| `401` on a workspace request | Sign in again. Check that the client and Edge Function use the same Supabase project. |
| `404` for the function | Verify the deployed function name and project match the client URL. |
| `409` while saving | Another session changed the workspace. Copy any unsaved text before reloading. |
| `413` while saving or uploading | Reduce the file size or workspace size and check hosted function limits. |
| `503` or “Loop storage is unavailable” | Check the Edge Function logs, MongoDB secret, database permissions, and Atlas network access. A successful health check alone does not rule out a database failure. |

Redact credentials, tokens, connection strings, and personal information before sharing logs or screenshots.
