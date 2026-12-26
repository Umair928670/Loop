# Loop: Supabase Auth + MongoDB (legacy backend)

> The public Loop frontend no longer uses authentication or this API. These notes describe the retained private backend; no credentials or deployment are required to run the public preview.

1. In MongoDB Atlas, create a database user with `readWrite` access only to the `loop` database. Supply its Atlas connection URI as the Supabase Edge Function secret `MONGODB_URI`. Optionally set `MONGODB_DATABASE` to override `loop`. Do not put the URI in a `VITE_*` variable, client code, or chat.
2. Configure Atlas network access for your Edge Function deployment. If your deployment cannot use a narrowly scoped Atlas allowlist, use a server with a fixed egress address rather than exposing the database broadly.
3. Deploy the Make server function from Make settings. Configure the deployed Loop URL as an allowed email redirect URL in Supabase Auth, and enable email/password authentication. Use test accounts and data in the preview.
4. If maintaining the legacy API, verify it with authenticated test requests. Check that requests without a valid session are rejected and that a second account cannot read the first account’s workspace or media.

MongoDB owns each authenticated account's workspace in `workspaces` and stores uploaded video and chat attachments in GridFS. The workspace contains profile edits, fixture profiles, posts, stories, engagement, follows, event RSVPs, inbox, notifications, and settings. The database is accessed only by the Edge Function, which verifies Supabase access tokens and derives ownership from the authenticated user. Supabase is used only for identity. Sample imagery can reference bundled static assets; new post photos are included in the workspace. The private workspace currently has an 8 MB save limit.

This is an account-scoped persistence layer for the existing demo, not a shared network: messages do not deliver to another account, and posts are not published to other accounts. Local demo data remains separate and is not automatically migrated.
