import { Link } from "react-router-dom";
import { MessageCircle, Heart, UserPlus, CalendarDays } from "lucide-react";
import { useLoop } from "../context";
import { Avatar } from "../components/Common";

export default function Notifications() {
  const { notices, user, read, set } = useLoop();
  return (
    <div className="card pad stack">
      <h1>Notifications</h1>
      {!read && (
        <button className="accent" onClick={() => set({ read: true })}>
          Mark all as read
        </button>
      )}
      {notices.map(([id, action, time, path], i) => {
        const Icon = [Heart, MessageCircle, UserPlus, CalendarDays][i];
        return (
          <Link key={i} to={path} className="row">
            <Avatar u={user(id)} />
            <div>
              <strong>{user(id).name}</strong> {action}
              <small>{time} ago</small>
            </div>
            <Icon className={read ? "ml-auto muted" : "ml-auto accent"} size={20} />
          </Link>
        );
      })}
    </div>
  );
}
