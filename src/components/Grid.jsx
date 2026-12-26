import { Link } from "react-router-dom";
import { MessageCircle, Heart, Video } from "lucide-react";
import { Empty } from "../components/Common";

export default function Grid({ list }) {
  return list.length ? (
    <div className="gallery">
      {list.map((p) => (
        <Link to={"/post/" + p.id} key={p.id}>
          {p.video ? (
            <>
              <img src={p.poster} alt={p.text || "Video"} />
              <Video className="video-mark" aria-label="Video" />
            </>
          ) : p.image ? (
            <img alt={p.text || "Photo"} src={p.image} />
          ) : (
            <p>{p.text}</p>
          )}
          <span className="row">
            <Heart size={16} />
            {p.likes + Number(!!p.liked)}
            <MessageCircle size={16} />
            {p.comments.length}
          </span>
        </Link>
      ))}
    </div>
  ) : (
    <Empty>No posts here yet.</Empty>
  );
}
