import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Info, Search, Reply, Heart, Trash2, X } from "lucide-react";
import { useLoop, toggle } from "../context";
import { online, preview } from "../inbox";
import { Avatar, Modal, Person } from "../components/Common";
import ChatComposer, { stickers } from "../components/ChatComposer";

function Attachment({ message }) {
  const { media } = useLoop();
  const [url, show] = useState(message.media ? null : message.photo),
    [large, expand] = useState(false);
  useEffect(() => {
    if (!message.media) return;
    let active = true,
      src;
    media.get(message.media)
      .then((blob) => {
        if (active) {
          src = URL.createObjectURL(blob);
          show(src);
        }
      })
      .catch(() => show(""));
    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [message.media, media]);
  if (!url) return <small>{url === null ? "Loading…" : "Attachment unavailable"}</small>;
  if (message.audio)
    return (
      <audio
        controls
        src={url}
        onPlay={(e) =>
          document.querySelectorAll("audio").forEach((a) => {
            if (a !== e.currentTarget) a.pause();
          })
        }
      />
    );
  return (
    <>
      <button className="dm-photo" onClick={() => expand(true)}>
        <img alt="Shared photo" src={url} />
      </button>
      {large && (
        <Modal title="Photo" close={() => expand(false)}>
          <img alt="Shared photo" src={url} />
        </Modal>
      )}
    </>
  );
}
function timestamp(time) {
  const date = new Date(time);
  return (
    (date.toDateString() === new Date().toDateString()
      ? "Today"
      : date.toLocaleDateString(undefined, { month: "short", day: "numeric" })) +
    " at " +
    date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
  );
}
export default function Conversation({ id }) {
  const { user, set, unread, messages, media, connected, mutedChats = [] } = useLoop();
  const contact = user(id),
    thread = messages[id] || [];
  const [reply, respond] = useState(""),
    [panel, open] = useState(""),
    [query, search] = useState("");
  const body = useRef(),
    go = useNavigate();
  useEffect(() => {
    if (unread.includes(id)) set({ unread: toggle(unread, id) });
  }, [id, unread, set]);
  useLayoutEffect(() => {
    if (body.current && !query) body.current.scrollTop = body.current.scrollHeight;
  }, [thread.length, query]);
  if (!contact || !id)
    return (
      <div className="pad">
        Student unavailable.{" "}
        <Link className="accent" to="/messages">
          Inbox
        </Link>
      </div>
    );
  function update(list) {
    set({ messages: { ...messages, [id]: list } });
  }
  function send(message) {
    update([...thread, { from: 0, time: Date.now(), reply, ...message }]);
    respond("");
    search("");
    open("");
  }
  function react(m) {
    update(thread.map((item) => (item === m ? { ...m, liked: !m.liked } : item)));
  }
  function remove(list) {
    list.forEach((m) => {
      if (m.media) media.del(m.media).catch(() => {});
    });
    update(thread.filter((m) => !list.includes(m)));
  }
  const results = query
    ? thread.filter((m) =>
        `${preview(m)} ${m.text || ""}`.toLowerCase().includes(query.toLowerCase()),
      )
    : thread;
  return (
    <section className="dm-chat" aria-label={`Chat with ${contact.name}`}>
      <div className="chat-title row">
        <Link className="dm-back" to="/messages" aria-label="Inbox">
          <ArrowLeft />
        </Link>
        <Person u={contact} detail={online.includes(id) ? "Active now" : contact.dept} size={45} />
        <button aria-label="Search conversation" onClick={() => open("search")}>
          <Search />
        </button>
        <button aria-label="Chat details" onClick={() => open("Details")}>
          <Info />
        </button>
      </div>
      {panel === "search" && (
        <div className="row chat-find">
          <input
            autoFocus
            placeholder="Search this chat"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <button
            aria-label="Close search"
            onClick={() => {
              open("");
              search("");
            }}
          >
            <X />
          </button>
        </div>
      )}
      <div className="thread-body" ref={body} role="log">
        {!query && (
          <div className="contact-intro">
            <Avatar u={contact} size={76} />
            <h2>{contact.name}</h2>
            <small>{contact.dept} · CUST</small>
            <Link to={"/profile/" + id}>View profile</Link>
          </div>
        )}
        {query && !results.length && <p className="muted text-center">No matching messages</p>}
        {results.map((m, i) => {
          const mine = !m.from,
            Sticker = stickers[m.sticker],
            last = results[i + 1]?.from !== m.from;
          return (
            <div key={m.time + "-" + i}>
              {(!i || m.time - results[i - 1].time > 900000) && (
                <small className="dm-time">{timestamp(m.time)}</small>
              )}
              <div
                className={
                  "line " +
                  (mine ? "outgoing " : "") +
                  (last ? "last " : "") +
                  (m.liked ? "reacted" : "")
                }
              >
                {!mine && <div className="sender">{last && <Avatar u={contact} size={28} />}</div>}
                <div
                  className="msg-content"
                  onDoubleClick={() => react(m)}
                  title={timestamp(m.time)}
                >
                  {m.reply && <blockquote className="truncate">{m.reply}</blockquote>}
                  {(m.photo || m.audio) && <Attachment message={m} />}
                  {Sticker && (
                    <Sticker
                      size={47}
                      color="var(--accent)"
                      fill={m.sticker === "Heart" ? "var(--accent)" : "none"}
                      aria-label={m.sticker}
                    />
                  )}
                  {m.text && <p>{m.text}</p>}
                  {m.liked && (
                    <button
                      className="reaction"
                      aria-label="Remove reaction"
                      onClick={() => react(m)}
                    >
                      <Heart size={14} color="var(--accent)" fill="var(--accent)" />
                    </button>
                  )}
                </div>
                <div className="msg-tools">
                  <button aria-label="React" onClick={() => react(m)}>
                    <Heart />
                  </button>
                  <button aria-label="Reply" onClick={() => respond(preview(m))}>
                    <Reply />
                  </button>
                  {mine && (
                    <button aria-label="Unsend" onClick={() => remove([m])}>
                      <Trash2 />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <ChatComposer send={send} reply={reply} cancel={() => respond("")} />
      {panel === "Details" && (
        <Modal title="Chat details" close={() => open("")}>
          <Person u={contact} />
          <label className="row between">
            Mute messages
            <input
              type="checkbox"
              checked={mutedChats.includes(id)}
              onChange={() => set({ mutedChats: toggle(mutedChats, id) })}
            />
          </label>
          <small>{connected ? "Private demo chat · Saved to your account." : "Demo chat · Saved in this browser."}</small>
          <button className="accent" onClick={() => open("Delete")}>
            Delete chat
          </button>
        </Modal>
      )}
      {panel === "Delete" && (
        <Modal title="Delete this chat?" close={() => open("")}>
          <p>{connected ? "This removes the conversation from your account." : "This removes the conversation from this device."}</p>
          <button
            className="primary"
            onClick={() => {
              remove(thread);
              go("/messages", { replace: true });
            }}
          >
            Delete chat
          </button>
        </Modal>
      )}
    </section>
  );
}
