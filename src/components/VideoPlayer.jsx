import { useEffect, useState, useRef } from "react";
import { useLoop } from "../context";

export function pauseVideos(except) {
  document.querySelectorAll("video").forEach((video) => {
    if (video !== except && !video.paused) video.pause();
  });
}

export default function VideoPlayer({
  source,
  poster,
  story = false,
  onReady,
  onFailure,
  onPlaying,
  videoRef,
  ...events
}) {
  const { media } = useLoop();
  const [url, setUrl] = useState("");
  const [status, change] = useState("loading");
  const local = useRef(null);
  const ref = videoRef || local;
  useEffect(() => {
    let active = true,
      objectUrl;
    async function resolve() {
      if (typeof source === "string" && source.startsWith("/")) {
        setUrl(source);
        return;
      }
      try {
        const file = source instanceof Blob ? source : await media.get(source);
        if (active) {
          objectUrl = URL.createObjectURL(file);
          setUrl(objectUrl);
        }
      } catch {
        if (active) change("error");
      }
    }
    resolve();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source, media]);
  useEffect(() => {
    if (status === "error") onFailure?.();
  }, [status, onFailure]);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const hide = () => {
      if (document.hidden) video.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      video.pause();
    };
  }, [ref, url]);
  return (
    <div className="player">
      {url && status !== "error" && (
        <video
          ref={ref}
          src={url}
          poster={poster}
          controls={!story}
          playsInline
          muted={story}
          autoPlay={story}
          preload={story || onReady ? "auto" : "metadata"}
          onPlay={(e) => pauseVideos(e.currentTarget)}
          onLoadedMetadata={(e) => {
            if (!e.currentTarget.videoWidth) change("error");
            else if (!onReady && !story) change("ready");
          }}
          onLoadedData={(e) => {
            if (!e.currentTarget.videoWidth) return;
            change("ready");
            onReady?.(e.currentTarget);
          }}
          onWaiting={() => change("loading")}
          onPlaying={() => {
            change("ready");
            onPlaying?.();
          }}
          onCanPlay={() => change("ready")}
          onError={() => change("error")}
          {...events}
        />
      )}
      {status === "loading" && <small role="status">Loading video…</small>}
      {status === "error" && <p role="alert">Video unavailable or unsupported on this device.</p>}
    </div>
  );
}
