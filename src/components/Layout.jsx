import { useState, useEffect } from "react";
import { Link, NavLink, matchPath, useLocation, Outlet } from "react-router-dom";
import {
  House,
  Compass,
  UsersRound,
  CalendarDays,
  MessageCircle,
  Bell,
  Heart,
  UserRound,
  Settings,
  Plus,
  Ellipsis,
  Menu,
  LogIn,
  LockKeyhole,
} from "lucide-react";
import { motion } from "motion/react";
import { useLoop } from "../context";
import { Person, Modal } from "./Common";
const links = [
  ["Home", "/", House],
  ["Explore", "/explore", Compass],
  ["Discover Students", "/students", UsersRound],
  ["Events", "/events", CalendarDays],
  ["Messages", "/messages", MessageCircle],
  ["Notifications", "/notifications", Bell],
  ["My Profile", "/profile/0", UserRound],
  ["Settings", "/settings", Settings],
  ["Create Post", "/create", Plus],
  ["Likes", "/likes", Heart],
];
function Logo() {
  return (
    <Link to="/" className="logo">
      <svg width="45" height="40" viewBox="0 0 48 40" fill="none">
        <path
          d="M24 20C18 9 16 6 11 6C0 6 0 27 11 27C21 27 25 6 36 6C48 6 48 27 36 27C31 27 28 25 24 20Z"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
          transform="rotate(-13 24 20) translate(0 4)"
        />
      </svg>
      Loop
    </Link>
  );
}
function Navigation({ items }) {
  const { read, unread, mutedChats = [] } = useLoop();
  const count = unread.filter((id) => !mutedChats.includes(id)).length;
  return items.map((i) => {
    const [name, path, Icon] = links[i];
    return (
      <NavLink
        key={name}
        to={path}
        title={name}
        aria-label={name}
        className={i === 8 ? "primary create" : ""}
      >
        <Icon size={23} />
        <span>{name}</span>
        {i === 4 && count > 0 && <b>{count}</b>}
        {i === 5 && !read && <i />}
      </NavLink>
    );
  });
}
function Sidebar() {
  const { me, connected, guest, exit } = useLoop();
  return (
    <motion.aside initial={{ x: -14 }} animate={{ x: 0 }}>
      <Logo />
      <nav>
        <Navigation items={guest ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 9, 6, 7, 8]} />
      </nav>
      <div className="account row between">
        {guest ? <button onClick={exit} aria-label="Sign in" className="flex min-h-11 w-full items-center justify-center rounded-xl bg-[#fceae6] px-3 font-semibold text-[#862e25]"><LogIn size={18}/><span className="hidden min-[1051px]:inline">Sign in</span></button> : <>
          <Person u={me} detail={connected ? "CUST · Account" : "CUST · Demo"} />
          <Link to="/settings" aria-label="Account settings"><Ellipsis size={20} /></Link>
        </>}
      </div>
    </motion.aside>
  );
}
function Mobile() {
  const { guest, exit } = useLoop();
  const [menu, open] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => open(false), [pathname]);
  return (
    <div className="mobile">
      <header className="row between">
        <Logo />
        <nav>
          {guest ? <button onClick={exit} className="min-h-11 px-3 text-sm font-bold text-[#862e25]">Sign in</button> : <><Navigation items={[9, 5]} />
          <button aria-label="Menu" onClick={() => open(true)}>
            <Menu />
          </button></>}
        </nav>
      </header>
      <nav className="bottom">
        <Navigation items={guest ? [0, 1, 2, 3] : [0, 1, 8, 4, 6]} />
      </nav>
      {menu && (
        <Modal close={() => open(false)} title="Loop · CUST demo">
          <nav onClick={() => open(false)}>
            <Navigation items={[2, 3, 7]} />
          </nav>
        </Modal>
      )}
    </div>
  );
}
export default function Layout() {
  const { pathname, key, hash } = useLocation();
  const { guest, exit } = useLoop();
  const privatePage = ["/messages/*", "/notifications", "/likes", "/settings", "/create/*"].some(
    path => matchPath(path, pathname),
  );
  useEffect(() => {
    document.title =
      (links.find((l) => l[1] === pathname)?.[0] ||
        (pathname.startsWith("/messages/")
          ? "Messages"
          : pathname.startsWith("/profile")
            ? "Profile"
            : "Campus")) + " · Loop";
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [key]);
  return (
    <>
      <Sidebar />
      <Mobile />
      {guest && privatePage ? <div className="workspace"><main className="standalone">
        <section className="card pad stack">
          <LockKeyhole size={24} className="text-[#862e25]"/>
          <h1>Sign in to continue</h1>
          <p>This page is only available to signed-in accounts. You can still browse Loop as a guest.</p>
          <div className="row flex-wrap">
            <button onClick={exit} className="min-h-11 rounded-lg bg-[#a63228] px-4 font-bold text-white hover:bg-[#86271f] hover:text-white">Sign in</button>
            <Link to="/" className="inline-flex min-h-11 items-center px-3">Back to feed</Link>
          </div>
        </section>
      </main></div> : <Outlet />}
    </>
  );
}

export function Standalone() {
  const { key } = useLocation();
  return (
    <div className="workspace">
      <motion.main
        className="standalone"
        key={key}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
