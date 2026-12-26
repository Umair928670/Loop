import RightRail from "../components/RightRail";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Video, SlidersHorizontal } from "lucide-react";
import StoryViewer from "../components/StoryViewer";
import { useNavigate } from "react-router-dom";
import { useLoop } from "../context";
import { Avatar, Tabs, Modal, Empty } from "../components/Common";
import PostCard from "../components/PostCard";
function Stories() {
  const { user, stories, seen, guest } = useLoop();
  const [id, view] = useState(null),
    [pos, scroll] = useState(0);
  const track = useRef(),
    go = useNavigate();
  const items = stories
    .filter((item) => item.until > Date.now())
    .sort((a, b) => Number(!b.author) - Number(!a.author));
  const authors = [...new Set([...(guest ? [] : [0]), ...items.map((item) => item.author)])];
  const index = items.findIndex((item) => item.id === id);
  return (
    <section className="card stories">
      <div
        className="track"
        ref={track}
        onScroll={(e) => {
          const t = e.currentTarget;
          scroll(t.scrollLeft + t.clientWidth >= t.scrollWidth - 2 ? 2 : t.scrollLeft > 2 ? 1 : 0);
        }}
      >
        {authors.map((i) => {
          const group = items.filter((item) => item.author === i);
          const unread = group.find((item) => !seen.includes(item.id));
          const first = unread || group[0];
          return (
            <button
              key={i}
              className="story"
              onClick={() => (first ? view(first.id) : go("/create/story"))}
            >
              <div className={"circle " + (unread ? "" : "viewed")}>
                <Avatar u={user(i)} size={60} />
                {!first ? (
                  <Plus />
                ) : (
                  group.some((item) => item.video) && <Video aria-label="Video story" />
                )}
              </div>
              {i ? user(i).name.split(" ")[0] : "Your story"}
            </button>
          );
        })}
      </div>
      {pos !== 0 && (
        <button
          aria-label="Previous stories"
          className="round left-2"
          onClick={() => track.current.scrollBy({ left: -285, behavior: "smooth" })}
        >
          <ChevronLeft size={17} />
        </button>
      )}
      {pos !== 2 && (
        <button
          aria-label="More stories"
          className="round right-2"
          onClick={() => track.current.scrollBy({ left: 285, behavior: "smooth" })}
        >
          <ChevronRight size={17} />
        </button>
      )}
      {index >= 0 && <StoryViewer items={items} index={index} view={view} />}
    </section>
  );
}
export default function Home() {
  const { posts, following, guest } = useLoop();
  const [tab, select] = useState("For You"),
    [filter, change] = useState("All posts"),
    [show, open] = useState(false);
  let list = posts.filter(
    (p) =>
      (tab !== "Following" || following.includes(p.author)) &&
      (filter === "All posts" ||
        (filter === "Saved posts" ? p.saved : filter === "Videos only" ? p.video : p.image)),
  );
  if (tab === "Latest") list.sort((a, b) => b.created - a.created);
  return (
    <div className="workspace home">
      <div className="columns">
        <main>
          {guest && <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5cfc5] bg-[#fff6ef] px-4 py-2.5 text-[#653226]">
            <div><strong className="block text-sm">Campus preview</strong><p className="text-sm">You’re browsing sample campus content.</p></div>
          </div>}
          <div className="story-pin">
            <Stories />
          </div>
          <div className="row between filters">
            <Tabs items={guest ? ["For You", "Latest"] : ["For You", "Following", "Latest"]} value={tab} onChange={select} />
            <button
              aria-label="Filter posts"
              className={filter !== "All posts" ? "accent" : ""}
              onClick={() => open(true)}
            >
              {filter !== "All posts" && filter}
              <SlidersHorizontal size={19} />
            </button>
          </div>
          <div className="stack">
            {list.map((p, i) => (
              <PostCard key={p.id} post={p} index={i} />
            ))}
            {!list.length && (
              <Empty>No matching posts. Try a different filter or follow more students.</Empty>
            )}
          </div>
          {show && (
            <Modal title="Filter posts" close={() => open(false)}>
              {["All posts", "Photos only", "Videos only", ...(guest ? [] : ["Saved posts"])].map((f) => (
                <button
                  className={f === filter ? "accent" : ""}
                  key={f}
                  onClick={() => {
                    change(f);
                    open(false);
                  }}
                >
                  {f}
                </button>
              ))}
            </Modal>
          )}
        </main>
        <RightRail />
      </div>
    </div>
  );
}
