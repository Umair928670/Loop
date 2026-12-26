import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { GridFSBucket, MongoClient } from "npm:mongodb@6";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
const app = new Hono();

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey", "x-client-info"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

const prefix = "/make-server-7398d7f8";
let connection: Promise<MongoClient> | undefined;
async function database() {
  const uri = Deno.env.get("MONGODB_URI");
  if (!uri) throw new Error("database not configured");
  connection ??= new MongoClient(uri, { serverSelectionTimeoutMS: 7000, maxPoolSize: 4 })
    .connect().catch((error) => { connection = undefined; throw error; });
  return (await connection).db(Deno.env.get("MONGODB_DATABASE") || "loop");
}
const auth = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const secure = (handler: (c: any, owner: string, db: Awaited<ReturnType<typeof database>>) => Promise<Response>) =>
  async (c: any) => {
    const token = c.req.header("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return c.json({ error: "Sign in to continue." }, 401);
    try {
      const { data, error } = await auth.auth.getUser(token);
      if (error || !data.user) return c.json({ error: "Your session has expired." }, 401);
      c.header("Cache-Control", "private, no-store");
      return await handler(c, data.user.id, await database());
    } catch {
      return c.json({ error: "Loop storage is unavailable. Check the MongoDB configuration." }, 503);
    }
  };

const stateFields = ["me", "posts", "stories", "following", "people", "notices", "going", "seen",
  "read", "messages", "unread", "inboxVersion", "mutedChats", "note", "reduce"];
app.get(`${prefix}/workspace`, secure(async (c, owner, db) => {
  const row = await db.collection<{ _id: string }>("workspaces").findOne({ _id: owner }, { projection: { _id: 0, state: 1, revision: 1 } });
  return c.json(row ?? { state: null, revision: 0 });
}));
app.put(`${prefix}/workspace`, secure(async (c, owner, db) => {
  const raw = await c.req.text();
  if (new TextEncoder().encode(raw).length > 8_000_000) return c.json({ error: "Workspace is too large to save." }, 413);
  let request;
  try { request = JSON.parse(raw); } catch { return c.json({ error: "Invalid data." }, 400); }
  const { state, revision } = request ?? {};
  if (!state || !Number.isSafeInteger(revision) || revision < 0 ||
      typeof state.me?.name !== "string" || state.me.id !== 0 ||
      !["people", "posts", "stories", "following", "notices"].every((key) => Array.isArray(state[key])) ||
      !state.messages || typeof state.messages !== "object") {
    return c.json({ error: "Invalid Loop workspace." }, 400);
  }
  const clean = Object.fromEntries(stateFields.filter((key) => Object.hasOwn(state, key)).map((key) => [key, state[key]]));
  const rows = db.collection<{ _id: string; owner: string; state: unknown; revision: number }>("workspaces");
  if (revision === 0) {
    try {
      await rows.insertOne({ _id: owner, owner, state: clean, revision: 1 });
    } catch (error) {
      if ((error as {code?: number}).code === 11000) return c.json({ error: "Workspace changed in another session. Reload before editing." }, 409);
      throw error;
    }
  } else {
    const result = await rows.updateOne({ _id: owner, revision }, { $set: { state: clean }, $inc: { revision: 1 } });
    if (!result.matchedCount) return c.json({ error: "Workspace changed in another session. Reload before editing." }, 409);
  }
  return c.json({ revision: revision + 1 });
}));

const allowedMedia = /^(?:video\/(?:mp4|webm)|audio\/(?:webm|ogg|mp4|mpeg|wav)|image\/(?:jpeg|png|webp|gif|avif))$/;
const mediaKey = (c: any, owner: string) => {
  const key = c.req.param("key");
  return /^loop-(?:video|chat)-[a-z0-9-]{1,64}$/.test(key) ? `${owner}/${key}` : null;
};
app.put(`${prefix}/media/:key`, secure(async (c, owner, db) => {
  const key = mediaKey(c, owner);
  const type = (c.req.header("Content-Type") || "").split(";")[0];
  if (!key || !allowedMedia.test(type) || !c.req.raw.body) return c.json({ error: "Unsupported media." }, 400);
  const max = type.startsWith("video/") ? 50_000_000 : 15_000_000;
  if (Number(c.req.header("Content-Length")) > max) return c.json({ error: "File too large." }, 413);
  const bucket = new GridFSBucket(db);
  const upload = bucket.openUploadStream(key, { metadata: { type } });
  let length = 0;
  try {
    await pipeline(Readable.fromWeb(c.req.raw.body), async function* (chunks) {
      for await (const chunk of chunks) {
        length += chunk.length;
        if (length > max) throw new Error("file too large");
        yield chunk;
      }
    }, upload);
  } catch (error) {
    await upload.abort().catch(() => {});
    if (length > max) return c.json({ error: "File too large." }, 413);
    throw error;
  }
  return c.json({ saved: true }, 201);
}));
app.get(`${prefix}/media/:key`, secure(async (c, owner, db) => {
  const key = mediaKey(c, owner);
  if (!key) return c.notFound();
  const bucket = new GridFSBucket(db);
  const [file] = await bucket.find({ filename: key }).sort({ uploadDate: -1 }).limit(1).toArray();
  if (!file || !allowedMedia.test(file.metadata?.type)) return c.notFound();
  return new Response(Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream, {
    headers: { "Content-Type": file.metadata!.type, "Content-Length": String(file.length),
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}));
app.delete(`${prefix}/media/:key`, secure(async (c, owner, db) => {
  const key = mediaKey(c, owner);
  if (!key) return c.notFound();
  const bucket = new GridFSBucket(db);
  for await (const file of bucket.find({ filename: key })) await bucket.delete(file._id);
  return c.json({ deleted: true });
}));

// Health check endpoint
app.get("/make-server-7398d7f8/health", (c) => {
  return c.json({ status: "ok" });
});

Deno.serve(app.fetch);
