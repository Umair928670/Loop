import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, X, Play, Pause, Volume2, VolumeX, Plus } from "lucide-react";
import { useLoop } from "../context";
import { Avatar } from "./Common";
import VideoPlayer, { pauseVideos } from "./VideoPlayer";

export default function StoryViewer({ items, index, view }) {
  const dialog = useRef(null);
  useEffect(() => {
    pauseVideos();
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="story-viewer"
      aria-label="Stories"
      onCancel={() => view(null)}
      onClick={(e) => {
        if (e.target === dialog.current) view(null);
      }}
    >
      <motion.div
        className="story-frame"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
      >
        <Slide key={items[index].id} items={items} index={index} view={view} />
      </motion.div>
    </dialog>
  );
}
function Slide({ items, index, view }) {
  const story = items[index];
  const { user, seen, set } = useLoop();
  const author = user(story.author);
  const player = useRef(null),
    elapsed = useRef(0),
    bar = useRef(null);
  const [paused, pause] = useState(!!story.video),
    [muted, mute] = useState(true),
    [ready, loaded] = useState(false),
    [failed, fail] = useState(false);
  const next = () => view(items[index + 1]?.id ?? null);
  const previous = () => {
    if (index > 0) view(items[index - 1].id);
  };
  function toggle() {
    if (!story.video) return pause(!paused);
    const video = player.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => pause(true));
    else video.pause();
  }
  useEffect(() => {
    if (ready && !seen.includes(story.id)) set({ seen: [...seen, story.id] });
  }, [ready, seen, set, story.id]);
  useEffect(() => {
    function hide() {
      if (document.hidden) pause(true);
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  useEffect(() => {
    if (!ready || paused || failed) return;
    let frame,
      last = performance.now();
    const tick = (now) => {
      const video = player.current;
      elapsed.current += now - last;
      last = now;
      const progress = video ? video.currentTime / video.duration : elapsed.current / 6000;
      bar.current.style.transform = `scaleX(${Math.min(1, progress || 0)})`;
      if (!story.video && progress >= 1) {
        next();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused, failed, items, index]);
  useEffect(() => {
    function key(e) {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") previous();
      if (e.code === "Space" && e.target.tagName !== "BUTTON") {
        e.preventDefault();
        toggle();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  return (
    <>
      {story.video ? (
        <VideoPlayer
          story
          source={story.video}
          poster={story.poster}
          videoRef={player}
          onReady={() => loaded(true)}
          onPlaying={() => {
            loaded(true);
            pause(false);
          }}
          onPause={() => pause(true)}
          onEnded={next}
          onFailure={() => fail(true)}
        />
      ) : (
        <>
          <img
            className="story-photo"
            alt={`${author.name}’s story`}
            src={story.image}
            onLoad={() => loaded(true)}
            onError={() => fail(true)}
          />
          {!ready && <p role="status">{failed ? "Photo unavailable" : "Loading photo…"}</p>}
        </>
      )}
      <div className="story-top">
        <div className="story-bars">
          {items.map((item, i) => (
            <div key={item.id}>
              <i
                ref={i === index ? bar : null}
                style={{ transform: `scaleX(${i < index ? 1 : 0})` }}
              />
            </div>
          ))}
        </div>
        <div className="row">
          <Link to={"/profile/" + author.id} className="row flex-1">
            <Avatar u={author} size={36} />
            <strong className="truncate">{author.name}</strong>
          </Link>
          {!failed && (
            <button aria-label={paused ? "Resume story" : "Pause story"} onClick={toggle}>
              {paused ? <Play /> : <Pause />}
            </button>
          )}
          {story.video && !failed && (
            <button
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => {
                if (player.current) {
                  player.current.muted = !muted;
                  mute(!muted);
                }
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          )}
          <button aria-label="Close story" onClick={() => view(null)}>
            <X />
          </button>
        </div>
      </div>
      {index > 0 && (
        <button className="story-step left-2" aria-label="Previous story" onClick={previous}>
          <ChevronLeft />
        </button>
      )}
      <button className="story-step right-2" aria-label="Next story" onClick={next}>
        <ChevronRight />
      </button>
      {(story.text || !story.author) && (
        <div className="story-bottom">
          <p>{story.text}</p>
          {!story.author && (
            <Link className="row" to="/create/story">
              <Plus size={18} />
              Add to story
            </Link>
          )}
        </div>
      )}
    </>
  );
}
