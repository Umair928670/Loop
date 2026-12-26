import { createContext, useContext, useReducer, useEffect, useState, useRef, useMemo } from "react";
import { prepareInbox } from "./inbox";
import * as localMedia from "idb-keyval";
import { cloud } from "./lib/cloud";
import { users, posts, notices, campusReel } from "./data";
const Loop = createContext(null);
export const useLoop = () => useContext(Loop);
export function createInitialState(local = true) {
  const initial = {
    posts,
    stories: [2, 1, 4, 3, 6, 5, 7, 10, 9].map((author) => {
      const { image } = posts.find((p) => p.author === author);
      const created = Date.now() - author * 600000;
      return { id: author, author, image, created, until: created + 86400000 };
    }),
    me: users[0],
    following: [1, 2, 4, 6],
    remote: [],
    going: [],
    seen: [],
    read: false,
    messages: { 2: [[2, "Are you coming to Tech Fest?"]], 3: [[3, "See you after class!"]] },
    unread: [2, 3],
  };
  let state = initial;
  if (local) try {
    state = { ...initial, ...JSON.parse(localStorage.getItem("loop-demo")) };
    if (state.story) {
      const created = state.story.until - 86400000;
      state.stories.push({ ...state.story, created, id: created, author: 0 });
      delete state.story;
    }
  } catch {
    state = initial;
  }
  // Seed once, including for existing browsers, without renewing an expired story.
  if (!state.posts.some((post) => post.id === campusReel.id)) {
    const created = Date.now();
    state.posts = [{ ...campusReel, created }, ...state.posts];
    state.stories = [
      {
        id: campusReel.id,
        author: campusReel.author,
        video: "/campus-story.mp4",
        poster: campusReel.poster,
        created,
        until: created + 86400000,
      },
      ...state.stories,
    ];
  }
  prepareInbox(state);
  return state;
}
export const toggle = (list, id) =>
  list.includes(id) ? list.filter((v) => v !== id) : [...list, id];
function reducer(state, action) {
  if (action.type === "expire") {
    const stories = state.stories.filter((item) => item.until > action.now);
    return {
      ...state,
      stories,
      seen: state.seen.filter((id) => stories.some((item) => item.id === id)),
    };
  }
  if (action.type === "post")
    return {
      ...state,
      posts: state.posts.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)),
    };
  return { ...state, ...action };
}
const guestMedia = {
  get: async () => { throw new Error("Account attachments are not available to guests."); },
};
function guestState() {
  const sample = createInitialState(false);
  return { ...sample, messages: {}, unread: [], following: [], read: true };
}
function guestReducer(state, action) {
  if (action.type === "expire") return reducer(state, action);
  if (Array.isArray(action.seen)) return { ...state, seen: action.seen };
  return state;
}
export function GuestProvider({ children, exit }) {
  const [state, set] = useReducer(guestReducer, null, guestState);
  return (
    <Loop.Provider value={{
      ...state,
      set,
      guest: true,
      connected: false,
      people: users,
      user: id => users.find(u => u.id === Number(id)),
      notices: [],
      media: guestMedia,
      exit,
      patch: () => {},
    }}>
      {children}
    </Loop.Provider>
  );
}
export default function Provider({ children, initialCloud, exit, owner }) {
  const connected = !!initialCloud;
  const [state, set] = useReducer(reducer, initialCloud, (value) => value?.state ?? createInitialState());
  const revision = useRef(initialCloud?.revision);
  const saved = useRef(initialCloud?.state);
  const queue = useRef(Promise.resolve());
  const [retry, retrySave] = useReducer((n)=>n+1,0);
  const media = useMemo(()=>connected ? {
    get: async key => (await cloud('media/'+encodeURIComponent(key),{owner})).blob(),
    set: (key, file) => cloud('media/'+encodeURIComponent(key),{method:'PUT',body:file,owner}),
    del: key => cloud('media/'+encodeURIComponent(key),{method:'DELETE',owner}),
  } : localMedia,[connected,owner]);
  const [error, warn] = useState(false);
  useEffect(() => {
    if (connected) {
      if (state === saved.current) return;
      let canceled = false;
      queue.current = queue.current.then(async () => {
          if (canceled || state === saved.current) return;
          try {
            const response = await cloud('workspace',{method:'PUT',body:{state,revision:revision.current},owner});
            revision.current=(await response.json()).revision;
            saved.current=state;
            if(!canceled)warn(false);
          }catch(error){if(!canceled)warn(error.message)}
      });
      return () => { canceled = true; };
    }
    try {
      localStorage.setItem("loop-demo", JSON.stringify(state));
      warn(false);
    } catch {
      warn(true);
    }
  }, [state, connected, retry, owner]);
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const expired = state.stories.filter((item) => item.until <= now);
      if (expired.length) {
        expired.forEach((item) => {
          if (item.video?.startsWith("loop-video-")) media.del(item.video).catch(() => {});
        });
        set({ type: "expire", now });
      }
    };
    if (!state.stories.length) return;
    const next = Math.min(...state.stories.map((item) => item.until));
    const timer = setTimeout(check, Math.max(0, next - Date.now() + 1));
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [state.stories, media]);
  const people = [state.me, ...(connected ? state.people : [...users.slice(1), ...state.remote])];
  const user = (id) => people.find((u) => u.id === Number(id));
  return (
    <Loop.Provider
      value={{
        ...state,
        set,
        people,
        user,
        notices: connected ? state.notices : notices,
        connected, media, exit: async () => { await queue.current; await exit(); },
        patch: (id, patch) => set({ type: "post", id, patch }),
      }}
    >
      {error && (
        <div role="alert" className="storage">
          {connected ? error : 'Browser storage unavailable or full. Changes may not survive a refresh.'}
          {connected && <button className="accent ml-3" onClick={retrySave}>Retry save</button>}
        </div>
      )}
      {children}
    </Loop.Provider>
  );
}
