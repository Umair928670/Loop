import { useRef, useEffect, useId } from "react";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "./animate-ui/primitives/buttons/button";
import { useLoop, toggle } from "../context";
export { Button };
export function Avatar({ u, size = 42 }) {
  return (
    <img
      className="avatar"
      style={{ width: size, height: size }}
      alt={u.name}
      src={u.avatar}
      onError={(e) => {
        e.currentTarget.src = "/u0.jpg";
      }}
    />
  );
}
export function Person({ u, detail, size }) {
  return (
    <Link className="row person" to={"/profile/" + u.id}>
      <Avatar u={u} size={size} />
      <div>
        <strong>{u.name}</strong>
        <small>{detail || u.dept}</small>
      </div>
    </Link>
  );
}
export function Follow({ id }) {
  const { following, set, guest } = useLoop();
  if (guest) return null;
  const active = following.includes(id);
  return (
    <Button
      className={active ? "follow muted" : "follow accent"}
      onClick={() => set({ following: toggle(following, id) })}
    >
      {active ? "Following" : "Follow"}
    </Button>
  );
}
export function Tabs({ items, value, onChange }) {
  const id = useId();
  return (
    <div className="tabs">
      {items.map((t) => (
        <button key={t} className={value === t ? "chosen" : ""} onClick={() => onChange(t)}>
          {t}
          {value === t && <motion.i layoutId={id} />}
        </button>
      ))}
    </div>
  );
}
export function SearchBar({ value, onChange, placeholder = "Search students...", submit }) {
  return (
    <form
      className="row search"
      onSubmit={(e) => {
        e.preventDefault();
        submit?.();
      }}
    >
      <Search size={20} />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </form>
  );
}
export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="pad stack"
      >
        <div className="row between">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}
export function Empty({ children }) {
  return <p className="card pad muted text-center">{children}</p>;
}
