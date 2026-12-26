import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { SquarePen, MessageCircle, BellOff, GripVertical } from "lucide-react";
import { useLoop } from "../context";
import { age, preview, online } from "../inbox";
import { Avatar, SearchBar, Modal } from "../components/Common";
import Conversation from "./Conversation";
import "./messages.css";

const minInbox = 250;
const minChat = 365;

function ChatDivider() {
  const divider = useRef(null);
  const dragOffset = useRef(null);
  const [width, setWidth] = useState(null);
  const [limits, setLimits] = useState({ max: 520, initial: 315 });
  const clamp = (value) => Math.round(Math.max(minInbox, Math.min(limits.max, value)));
  const size = clamp(width ?? limits.initial);

  useLayoutEffect(() => {
    const container = divider.current.parentElement;
    container.style.setProperty("--inbox-width", `${size}px`);
    return () => container.style.removeProperty("--inbox-width");
  }, [size]);

  useEffect(() => {
    const container = divider.current.parentElement;
    const observer = new ResizeObserver(([entry]) => {
      setLimits({
        max: Math.floor(entry.contentRect.width - minChat),
        initial:
          window.innerWidth <= 1050 ? 295 : Math.min(410, Math.max(315, window.innerWidth * 0.28)),
      });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={divider}
      className="chat-divider"
      role="separator"
      tabIndex={0}
      aria-label="Inbox width"
      aria-controls="message-inbox"
      aria-orientation="vertical"
      aria-valuemin={minInbox}
      aria-valuemax={limits.max}
      aria-valuenow={size}
      aria-valuetext={`${size} pixels`}
      title="Drag to resize chat · Double-click to reset"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragOffset.current = event.clientX - size;
      }}
      onPointerMove={(event) => {
        if (dragOffset.current !== null && event.currentTarget.hasPointerCapture(event.pointerId)) {
          setWidth(clamp(event.clientX - dragOffset.current));
        }
      }}
      onLostPointerCapture={() => {
        dragOffset.current = null;
      }}
      onDoubleClick={() => setWidth(null)}
      onKeyDown={(event) => {
        const keys = {
          ArrowLeft: size - 16,
          ArrowRight: size + 16,
          Home: minInbox,
          End: limits.max,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        setWidth(clamp(keys[event.key]));
      }}
    >
      <span>
        <GripVertical size={16} />
      </span>
    </div>
  );
}

function NewChat({ close }) {
  const { people } = useLoop();
  const [query, search] = useState("");
  const results = people
    .slice(1)
    .filter((u) => u.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Modal title="New message" close={close}>
      <SearchBar value={query} onChange={search} placeholder="Search students" />
      <div className="stack dm-results">
        {results.map((u) => (
          <Link className="row" onClick={close} key={u.id} to={"/messages/" + u.id}>
            <Avatar u={u} />
            <div>
              <strong>{u.name}</strong>
              <small>{u.dept}</small>
            </div>
          </Link>
        ))}
        {!results.length && <small>No students found.</small>}
      </div>
    </Modal>
  );
}
export default function Messages() {
  const { id } = useParams();
  const { messages, me, people, unread, mutedChats = [], set, note, connected } = useLoop();
  const [q, search] = useState(""),
    [compose, open] = useState(false),
    [onlyNew, filter] = useState(false),
    [edit, editing] = useState(false),
    [draft, type] = useState("");
  const [compact, resize] = useState(() => matchMedia("(max-width: 820px)").matches);
  useEffect(() => {
    const media = matchMedia("(max-width: 820px)");
    const update = () => resize(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const threads = people
    .slice(1)
    .filter((u) => messages[u.id]?.length)
    .sort((a, b) => messages[b.id].at(-1).time - messages[a.id].at(-1).time);
  const [first] = useState(() => threads[0]?.id);
  const active = id
    ? Number(id)
    : compact
      ? null
      : messages[first]?.length
        ? first
        : threads[0]?.id;
  const results = threads.filter(
    (u) =>
      (!onlyNew || unread.includes(u.id)) && u.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const currentNote = note?.until > Date.now() ? note.text : "";
  return (
    <main className={"dm " + (id ? "dm-open" : "")}>
      <section id="message-inbox" className="inbox" aria-label="Inbox">
        <div className="inbox-top stack">
          <div className="row between">
            <h1 className="truncate">{me.name}</h1>
            <button aria-label="New message" onClick={() => open(true)}>
              <SquarePen size={24} />
            </button>
          </div>
          <SearchBar value={q} onChange={search} placeholder="Search" />
        </div>
        {!q && (
          <div className="notes">
            <button
              onClick={() => {
                type(currentNote);
                editing(true);
              }}
            >
              <span>{currentNote || "Share a note"}</span>
              <Avatar u={me} size={62} />
              Your note
            </button>
            {[
              [1, "Golden hour"],
              [2, "Tech Fest!"],
              [5, "Coffee?"],
              [7, "Design day"],
              [9, "Photo walk"],
            ].map(([key, text]) => {
              const u = people[key];
              return (
                <Link key={key} to={"/messages/" + key}>
                  <span>{text}</span>
                  <Avatar u={u} size={62} />
                  {u.name.split(" ")[0]}
                </Link>
              );
            })}
          </div>
        )}
        <div className="row between inbox-label">
          <h2>Messages</h2>
          <button aria-pressed={onlyNew} onClick={() => filter(!onlyNew)}>
            {onlyNew ? "Show all" : `Unread (${unread.length})`}
          </button>
        </div>
        <div className="thread-list">
          {results.map((u) => {
            const last = messages[u.id].at(-1);
            return (
              <Link
                key={u.id}
                to={"/messages/" + u.id}
                aria-current={active === u.id ? "page" : undefined}
                className={"row thread " + (unread.includes(u.id) ? "fresh" : "")}
              >
                <div className={"presence " + (online.includes(u.id) ? "online" : "")}>
                  <Avatar u={u} size={55} />
                </div>
                <div className="flex-1">
                  <div className="truncate">{u.name}</div>
                  <small className="row">
                    <span className="truncate">
                      {!last.from && "You: "}
                      {preview(last)}
                    </span>{" "}
                    · {age(last.time)}
                  </small>
                </div>
                {mutedChats.includes(u.id) && <BellOff size={16} />}
                {unread.includes(u.id) && <i />}
              </Link>
            );
          })}
          {!results.length && (
            <div className="pad muted text-center">
              {onlyNew ? "No unread chats" : "No conversations found"}
            </div>
          )}
        </div>
        <small className="dm-demo">{connected ? "Loop demo · Chats saved to your account" : "Loop demo · Chats stay on this device"}</small>
      </section>
      {!compact && <ChatDivider />}
      {active != null ? (
        <Conversation key={active} id={active} />
      ) : (
        <div className="dm-empty">
          <MessageCircle size={64} />
          <h2>Your messages</h2>
          <button className="primary" onClick={() => open(true)}>
            Send message
          </button>
        </div>
      )}
      {compose && <NewChat close={() => open(false)} />}
      {edit && (
        <Modal title="Your note" close={() => editing(false)}>
          <input
            placeholder="What’s on your mind?"
            value={draft}
            maxLength={60}
            onChange={(e) => type(e.target.value)}
          />
          <small>Shown here for 24 hours.</small>
          <button
            className="primary"
            disabled={!draft.trim() && !currentNote}
            onClick={() => {
              set({ note: { text: draft.trim(), until: Date.now() + 86400000 } });
              editing(false);
            }}
          >
            {draft.trim() ? "Share note" : "Remove note"}
          </button>
        </Modal>
      )}
    </main>
  );
}
