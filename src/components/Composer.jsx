import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import VideoPlayer from "./VideoPlayer";
import { ImagePlus, X, MapPin, Hash } from "lucide-react";
import { useLoop } from "../context";
import { Person, Button } from "../components/Common";
export default function Composer({ story = false }) {
  const { me, set, posts, stories, media: storage } = useLoop(),
    go = useNavigate();
  const [text, type] = useState(""),
    [place, locate] = useState(""),
    [tags, tag] = useState(""),
    [video, chooseVideo] = useState(null),
    [poster, thumbnail] = useState(""),
    [image, preview] = useState(""),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const file = useRef();
  async function upload(e) {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    warn("");
    if (!f.size) return warn("This file is empty.");
    if (["video/mp4", "video/webm"].includes(f.type)) {
      if (f.size > 50000000) return warn("Videos must be 50 MB or smaller.");
      chooseVideo(f);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"].includes(f.type))
      return warn("Choose a supported image, MP4 or WebM video.");
    wait(true);
    try {
      if (!f.type.startsWith("image/") || f.size > 15000000) throw Error();
      const bitmap = await createImageBitmap(f);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      canvas.width = bitmap.width * scale;
      canvas.height = bitmap.height * scale;
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      preview(canvas.toDataURL("image/jpeg", 0.82));
    } catch {
      warn("Choose a valid photo under 15 MB.");
    } finally {
      wait(false);
    }
  }
  function capture(player) {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 480 / Math.max(player.videoWidth, player.videoHeight));
    canvas.width = Math.max(1, player.videoWidth * scale);
    canvas.height = Math.max(1, player.videoHeight * scale);
    canvas.getContext("2d").drawImage(player, 0, 0, canvas.width, canvas.height);
    thumbnail(canvas.toDataURL("image/jpeg", 0.75));
  }
  const disabled = busy || (video ? !poster : !image && (story || !text.trim()));
  async function submit(e) {
    e.preventDefault();
    if (disabled) return;
    const created = Date.now();
    const media = video ? { video: `loop-video-${created}`, poster } : { image };
    if (video) {
      wait(true);
      try {
        await storage.set(media.video, video);
      } catch {
        warn("Could not save your video. Check browser storage and try again.");
        wait(false);
        return;
      }
    }
    if (story)
      set({
        stories: [
          ...stories,
          { id: created, author: 0, text, ...media, created, until: created + 86400000 },
        ],
      });
    else
      set({
        posts: [
          {
            id: created,
            created,
            author: 0,
            text: text.trim(),
            place,
            tags: tags
              .split(/[\s,#]+/)
              .filter(Boolean)
              .join(" "),
            ...media,
            likes: 0,
            comments: [],
            category: video ? "Videos" : image ? "Photography" : "Discussions",
          },
          ...posts,
        ],
      });
    go("/");
  }
  return (
    <form className="card pad stack" onSubmit={submit}>
      <h1>{story ? "Add story" : "Create post"}</h1>
      <Person u={me} />
      <textarea
        rows={5}
        maxLength={1500}
        placeholder="What’s happening on campus?"
        value={text}
        onChange={(e) => type(e.target.value)}
      />
      <input
        hidden
        type="file"
        ref={file}
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm"
        onChange={upload}
      />
      {image || video ? (
        <div className="relative">
          {video ? (
            <VideoPlayer source={video} onReady={capture} onFailure={() => thumbnail("")} />
          ) : (
            <img className="rounded-xl max-h-96 mx-auto" src={image} alt="Upload preview" />
          )}
          <button
            type="button"
            className="round top-3 right-3"
            disabled={busy}
            aria-label="Remove media"
            onClick={() => {
              preview("");
              chooseVideo(null);
              thumbnail("");
              warn("");
            }}
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          className="upload"
          onClick={() => file.current.click()}
        >
          <ImagePlus />
          {busy ? "Preparing photo…" : "Add photo or video"}
        </button>
      )}
      <small>Photos up to 15 MB · MP4 or WebM up to 50 MB</small>
      {error && <p role="alert">{error}</p>}
      {story ? (
        <small>Your story will be visible for 24 hours.</small>
      ) : (
        <>
          <label className="row">
            <MapPin />
            <input
              value={place}
              maxLength={80}
              placeholder="Add location"
              onChange={(e) => locate(e.target.value)}
            />
          </label>
          <label className="row">
            <Hash />
            <input
              value={tags}
              maxLength={150}
              placeholder="Add hashtags"
              onChange={(e) => tag(e.target.value)}
            />
          </label>
        </>
      )}
      <Button className="primary" disabled={disabled}>
        {busy ? "Preparing…" : story ? "Share story" : "Post"}
      </Button>
    </form>
  );
}
