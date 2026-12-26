import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useLoop } from "../context";
import Grid from "../components/Grid";

export default function Likes() {
  const { posts } = useLoop();
  const liked = posts.filter((post) => post.liked);
  return (
    <div className="stack">
      <h1>Likes</h1>
      {liked.length ? (
        <>
          <small>Posts you’ve liked · {liked.length}</small>
          <Grid list={liked} />
        </>
      ) : (
        <section className="card pad stack items-center text-center">
          <Heart className="accent" size={32} />
          <h2>No likes yet</h2>
          <p>Tap the heart on a post to find it here.</p>
          <Link className="primary" to="/explore">
            Explore posts
          </Link>
        </section>
      )}
    </div>
  );
}
