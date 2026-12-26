import { useEffect } from "react";
import { Link, NavLink, useLocation, Outlet } from "react-router-dom";
import { House, Compass, UsersRound, CalendarDays } from "lucide-react";
import { motion } from "motion/react";
const links = [
  ["Home", "/", House],
  ["Explore", "/explore", Compass],
  ["Discover Students", "/students", UsersRound],
  ["Events", "/events", CalendarDays],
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
function Navigation() {
  return links.map(([name, path, Icon]) => {
    return (
      <NavLink
        key={name}
        to={path}
        title={name}
        aria-label={name}
      >
        <Icon size={23} />
        <span>{name}</span>
      </NavLink>
    );
  });
}
function Sidebar() {
  return (
    <motion.aside initial={{ x: -14 }} animate={{ x: 0 }}>
      <Logo />
      <nav>
        <Navigation />
      </nav>
    </motion.aside>
  );
}
function Mobile() {
  return (
    <div className="mobile">
      <header className="row between">
        <Logo />
      </header>
      <nav className="bottom">
        <Navigation />
      </nav>
    </div>
  );
}
export default function Layout() {
  const { pathname, key, hash } = useLocation();
  useEffect(() => {
    document.title =
      (links.find((l) => l[1] === pathname)?.[0] ||
        (pathname.startsWith("/profile") ? "Profile" : "Campus")) + " · Loop";
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [key]);
  return (
    <>
      <Sidebar />
      <Mobile />
      <Outlet />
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
