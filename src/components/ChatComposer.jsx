import { useState, useRef, useEffect } from "react";
import {
  Heart,
  Image,
  Mic,
  Smile,
  X,
  Star,
  ThumbsUp,
  Flame,
  PartyPopper,
  Sun,
  Square,
  Send,
} from "lucide-react";
import { useLoop } from "../context";
import { Modal } from "./Common";
export const stickers = { Heart, Star, ThumbsUp, Flame, PartyPopper, Sun };
export default function ChatComposer({ send, reply, cancel }) {
  const { media } = useLoop();
  const [text, type] = useState(""),
    [photo, attach] = useState(null),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [recording, record] = useState(false),
    [picker, open] = useState(false);
  const input = useRef(),
    file = useRef(),
    recorder = useRef(),
    mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop(true);
    };
  }, []);
  useEffect(() => {
    if (reply) input.current.focus();
  }, [reply]);
  function stop(discard = false) {
    const media = recorder.current;
    if (!media) return;
    if (discard) media.onstop = null;
    if (media.state !== "inactive") media.stop();
    media.stream.getTracks().forEach((track) => track.stop());
    recorder.current = null;
    if (mounted.current) record(false);
  }
  useEffect(() => {
    if (!recording) return;
    const timeout = setTimeout(() => stop(), 60000);
    return () => clearTimeout(timeout);
  }, [recording]);
  async function start() {
    warn("");
    wait(true);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const media = new MediaRecorder(stream);
      recorder.current = media;
      const parts = [];
      media.ondataavailable = (e) => parts.push(e.data);
      media.onstop = () => publish({ audio: true }, new Blob(parts, { type: media.mimeType }));
      media.start();
      record(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      warn("Microphone unavailable. Check your browser permissions.");
    } finally {
      wait(false);
    }
  }
  async function publish(data, blob) {
    warn("");
    if (blob) {
      wait(true);
      const key = "loop-chat-" + crypto.randomUUID();
      try {
        await media.set(key, blob);
        data.media = key;
      } catch {
        warn("Unable to save attachment. Check your browser storage.");
        return;
      } finally {
        wait(false);
      }
    }
    if (!mounted.current) return;
    send(data);
    type("");
    attach(null);
    open(false);
  }
  async function choose(e) {
    const chosen = e.target.files[0];
    e.target.value = "";
    if (!chosen) return;
    warn("");
    try {
      if (chosen.size > 15000000 || !chosen.type.startsWith("image/")) throw Error();
      const bitmap = await createImageBitmap(chosen);
      bitmap.close();
      attach(chosen);
    } catch {
      warn("Choose a valid photo under 15 MB.");
    }
  }
  const [url, preview] = useState("");
  useEffect(() => {
    if (!photo) return;
    const src = URL.createObjectURL(photo);
    preview(src);
    return () => URL.revokeObjectURL(src);
  }, [photo]);
  return (
    <div className="composer-wrap">
      {reply && (
        <div className="replying row between">
          <span className="truncate">Replying to: {reply}</span>
          <button aria-label="Cancel reply" onClick={cancel}>
            <X size={18} />
          </button>
        </div>
      )}
      {error && <small role="alert">{error}</small>}
      {photo && (
        <div className="row mb-2">
          <img src={url} alt="Attachment preview" className="size-20 rounded-xl" />
          <button aria-label="Remove attachment" onClick={() => attach(null)}>
            <X />
          </button>
        </div>
      )}
      <form
        className="chat-compose row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy && !recording && (photo || text.trim()))
            publish({ text: text.trim(), photo: !!photo }, photo);
        }}
      >
        {recording ? (
          <>
            <button type="button" aria-label="Cancel recording" onClick={() => stop(true)}>
              <X />
            </button>
            <strong className="flex-1 accent">Recording · 1 min max</strong>
            <button type="button" aria-label="Send recording" onClick={() => stop()}>
              <Square size={17} fill="currentColor" />
              <Send size={20} />
            </button>
          </>
        ) : (
          <>
            <button type="button" aria-label="Stickers" onClick={() => open(true)}>
              <Smile />
            </button>
            <input
              ref={input}
              aria-label="Message"
              maxLength={1500}
              placeholder="Message..."
              value={text}
              onChange={(e) => type(e.target.value)}
            />
            <input
              ref={file}
              hidden
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={choose}
            />
            <button type="button" aria-label="Attach photo" onClick={() => file.current.click()}>
              <Image />
            </button>
            {text.trim() || photo ? (
              <button className="accent" disabled={busy}>
                Send
              </button>
            ) : (
              <>
                <button
                  type="button"
                  aria-label="Record voice message"
                  disabled={busy}
                  onClick={start}
                >
                  <Mic />
                </button>
                <button
                  aria-label="Send heart"
                  type="button"
                  onClick={() => publish({ sticker: "Heart" })}
                >
                  <Heart />
                </button>
              </>
            )}
          </>
        )}
      </form>
      {picker && (
        <Modal title="Send a sticker" close={() => open(false)}>
          <div className="grid grid-cols-3 gap-5">
            {Object.entries(stickers).map(([name, Icon]) => (
              <button
                className="accent"
                key={name}
                aria-label={name}
                onClick={() => publish({ sticker: name })}
              >
                <Icon size={42} />
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
