import { createContext, useContext, useEffect, useReducer } from "react";
import { users, posts, campusReel } from "./data";

const Loop = createContext(null);
export const useLoop = () => useContext(Loop);
export const toggle = (list, id) => list.includes(id) ? list.filter(value => value !== id) : [...list, id];

const storyLifetime = 24 * 60 * 60 * 1000;
function createPreview() {
  const now = Date.now();
  const stories = [2, 1, 4, 3, 6, 5, 7, 10, 9].map(author => {
    const { image } = posts.find(post => post.author === author);
    const created = now - author * 600000;
    return { id: author, author, image, created, until: created + storyLifetime };
  });
  return {
    posts: [{ ...campusReel, created: now }, ...posts],
    stories: [{
      id: campusReel.id, author: campusReel.author, video: "/campus-story.mp4",
      poster: campusReel.poster, created: now, until: now + storyLifetime,
    }, ...stories],
    seen: [],
    following: [],
    going: [],
  };
}

function previewReducer(state, action) {
  if (action.type === "expire") {
    const stories = state.stories.filter(story => story.until > action.now);
    if (stories.length === state.stories.length) return state;
    return { ...state, stories, seen: state.seen.filter(id => stories.some(story => story.id === id)) };
  }
  if (Array.isArray(action.seen)) return { ...state, seen: action.seen };
  return state;
}

const previewMedia = {
  get: async () => { throw new Error("Private attachments are not part of the public preview."); },
};

export function GuestProvider({ children }) {
  const [state, set] = useReducer(previewReducer, null, createPreview);
  useEffect(() => {
    if (!state.stories.length) return;
    const expire = () => set({ type: "expire", now: Date.now() });
    const next = Math.min(...state.stories.map(story => story.until));
    const timer = setTimeout(expire, Math.max(0, next - Date.now() + 1));
    document.addEventListener("visibilitychange", expire);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [state.stories]);

  return (
    <Loop.Provider value={{
      ...state,
      set,
      guest: true,
      connected: false,
      people: users,
      user: id => users.find(user => user.id === Number(id)),
      media: previewMedia,
    }}>
      {children}
    </Loop.Provider>
  );
}
