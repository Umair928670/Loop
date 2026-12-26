import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useLoop } from "../context";
import { semester } from "../data";
import { Avatar, Follow, Tabs, Empty } from "../components/Common";
import Grid from "../components/Grid";
import Edit from "../components/Edit";

export default function Profile() {
  const { id } = useParams();
  const { user, posts, following, connected, guest } = useLoop();
  const u = user(id);
  const [tab, select] = useState("Posts"),
    [edit, open] = useState(false);
  if (!u) return <Empty>Student not found.</Empty>;
  const owner = !guest && !u.id,
    own = posts.filter((p) => p.author === u.id);
  const list =
    tab === "Liked"
      ? posts.filter((p) => p.liked)
      : tab === "Saved"
        ? posts.filter((p) => p.saved)
        : own.filter((p) => tab === "Posts" || (tab === "Videos" ? p.video : p.image));
  return (
    <div className="stack">
      <section className="card profile">
        <img className="cover" src="/campus.jpg" alt="CUST campus" />
        <div className="pad stack">
          <div className="row between">
            <Avatar u={u} size={100} />
            {owner ? (
              <button className="primary" onClick={() => open(true)}>
                Edit profile
              </button>
            ) : !guest && (
              <div className="row">
                <Link to={"/messages/" + u.id}>Message</Link>
                <Follow id={u.id} />
              </div>
            )}
          </div>
          <div>
            <h1>{u.name}</h1>
            <small>
              {u.dept} · {semester(u.sem)} · {connected && owner ? "Your account" : "Demo profile"}
            </small>
          </div>
          <p>{u.bio}</p>
          <strong>{u.interests}</strong>
          <div className="row counts">
            <span>
              <b>{own.length}</b> Posts
            </span>
            <span>
              <b>{162 + u.id * 7 + Number(following.includes(u.id))}</b> Followers
            </span>
            <span>
              <b>{owner ? following.length : 50 + u.id}</b> Following
            </span>
          </div>
        </div>
      </section>
      <Tabs
        items={
          owner ? ["Posts", "Photos", "Videos", "Liked", "Saved"] : ["Posts", "Photos", "Videos"]
        }
        value={tab}
        onChange={select}
      />
      <Grid list={list} />
      {edit && <Edit close={() => open(false)} />}
    </div>
  );
}
