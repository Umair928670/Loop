import { Link, useParams } from "react-router-dom";
import { useLoop } from "../context";
import { Empty } from "../components/Common";
import PostCard from "../components/PostCard";

export default function Detail() {
  const { posts } = useLoop(),
    { id } = useParams();
  const post = posts.find((p) => p.id === Number(id));
  return post ? (
    <PostCard post={post} />
  ) : (
    <Empty>
      Post unavailable.{" "}
      <Link className="accent" to="/">
        Back home
      </Link>
    </Empty>
  );
}
