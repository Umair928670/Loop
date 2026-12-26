import VideoPlayer from "./VideoPlayer";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Ellipsis, MessageCircle, Send, Bookmark, ArrowUp, MapPin } from "lucide-react";
import { Heart } from "./animate-ui/icons/heart";
import { useLoop } from "../context";
import { semester } from "../data";
import { Avatar, Person, Modal, Button, Follow } from "./Common";
function ago(created) {
  const m = Math.floor((Date.now() - created) / 60000);
  return m < 1
    ? "Just now"
    : m < 60
      ? m + "m"
      : m < 1440
        ? Math.floor(m / 60) + "h"
        : Math.floor(m / 1440) + "d";
}
function CommentSection({ post, field, expanded, expand }) {
  const { me, patch, user, guest } = useLoop();
  const [text, type] = useState("");
  const list = post.comments;
  return (
    <>
      {list.length > 1 && (
        <button className="muted more" onClick={() => expand(!expanded)}>
          {expanded ? "Hide comments" : `View all ${list.length} comments`}
        </button>
      )}
      {(expanded ? list : list.slice(0, 1)).map(([id, c], i) => (
        <p className="comment" key={i}>
          <Link to={"/profile/" + id}>
            <strong>{user(id).name}</strong>
          </Link>{" "}
          {c}
        </p>
      ))}
      {!guest && <form
        className="row reply"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            patch(post.id, { comments: [[0, text.trim()], ...list] });
            type("");
          }
        }}
      >
        <Avatar u={me} size={32} />
        <input
          ref={field}
          placeholder="Add a comment..."
          value={text}
          maxLength={500}
          onChange={(e) => type(e.target.value)}
        />
        <button disabled={!text.trim()} aria-label="Send comment">
          <ArrowUp size={19} />
        </button>
      </form>}
    </>
  );
}
export default function PostCard({ post: p, index = 0 }) {
  const { user, patch, set, posts, media, connected, guest } = useLoop(),
    u = user(p.author),
    field = useRef(null),
    go = useNavigate();
  const [dialog, open] = useState(""),
    [expanded, expand] = useState(false),
    [status, report] = useState("");
  const url = location.origin + "/post/" + p.id;
  const like = () => patch(p.id, { liked: !p.liked });
  const save = () => patch(p.id, { saved: !p.saved });
  return (
    <motion.article
      className="card pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 4) * 0.045 }}
    >
      <div className="row posthead">
        <Person u={u} size={46} detail={`${u.dept} · ${semester(u.sem)}`} />
        <time>{ago(p.created)}</time>
        <button aria-label="Post options" onClick={() => open("Post options")}>
          <Ellipsis size={22} />
        </button>
      </div>
      <div className="caption">
        {p.text}{" "}
        {p.tags
          .split(" ")
          .filter(Boolean)
          .map((tag, i) => (
            <Link key={i} to={"/explore?q=" + encodeURIComponent(tag)}>
              #{tag}{" "}
            </Link>
          ))}
        {p.place && (
          <small className="row">
            <MapPin size={14} />
            {p.place}
          </small>
        )}
      </div>
      {p.video && <VideoPlayer source={p.video} poster={p.poster} />}
      {p.image && (
        <button className="photo" onClick={() => open("Photo")}>
          <img
            src={p.image}
            alt={p.text || "Campus post"}
            onError={(e) => (e.currentTarget.src = "/campus.jpg")}
          />
        </button>
      )}
      <div className="row actions">
        {guest ? <span className="row" aria-label={`${p.likes} likes`}><Heart size={24}/>{p.likes}</span> : <Button
          className={p.liked ? "accent" : ""}
          aria-label={p.liked ? "Unlike" : "Like"}
          onClick={like}
        >
          <Heart animateOnTap size={24} fill={p.liked ? "currentColor" : "none"} />
          {p.likes + Number(!!p.liked)}
        </Button>}
        <button
          aria-label={guest ? "View comments" : "Comment"}
          onClick={() => {
            expand(true);
            field.current?.focus();
          }}
        >
          <MessageCircle />
          {p.comments.length}
        </button>
        <button
          aria-label="Share"
          onClick={() => {
            report("");
            open("Share post");
          }}
        >
          <Send size={22} />
        </button>
        {!guest && <Button aria-label={p.saved ? "Unsave" : "Save"} onClick={save} className="ml-auto">
          <Bookmark fill={p.saved ? "currentColor" : "none"} />
        </Button>}
      </div>
      <CommentSection post={p} field={field} expanded={expanded} expand={expand} />
      {dialog && (
        <Modal title={dialog} close={() => open("")}>
          {dialog === "Photo" ? (
            <img src={p.image} alt={p.text} />
          ) : dialog === "Share post" ? (
            <>
              <input readOnly value={url} onFocus={(e) => e.target.select()} />
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    report("Link copied");
                  } catch {
                    report("Select and copy the link above.");
                  }
                }}
              >
                Copy link
              </button>
              {status}
              {p.author === 0 && !guest && <small>{connected ? "This post is private to your account." : "Demo posts are only available in this browser."}</small>}
            </>
          ) : (
            <>
              <Link to={"/profile/" + u.id}>View profile</Link>
              {p.author !== 0 && <Follow id={p.author} />}
              {!guest && <button
                onClick={() => {
                  save();
                  open("");
                }}
              >
                {p.saved ? "Remove from saved" : "Save post"}
              </button>}
              {!guest && p.author === 0 && p.id > 9 && (
                <button
                  className="accent"
                  onClick={() => {
                    if (p.video) media.del(p.video).catch(() => {});
                    set({ posts: posts.filter((a) => a.id !== p.id) });
                    go("/");
                  }}
                >
                  Delete post
                </button>
              )}
            </>
          )}
        </Modal>
      )}
    </motion.article>
  );
}
