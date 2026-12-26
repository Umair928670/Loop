import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from "react-router";
import { MotionConfig } from "motion/react";
import { useLoop } from "./context";
import AccountGate from "./components/AccountGate";
import Layout, { Standalone } from "./components/Layout";

function page(load) {
  return async () => ({ Component: (await load()).default });
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      path="/"
      element={<Layout />}
      hydrateFallbackElement={
        <p className="pad" role="status">
          Loading Loop…
        </p>
      }
    >
      <Route index lazy={page(() => import("./pages/Home"))} />
      <Route path="messages/:id?" lazy={page(() => import("./pages/Messages"))} />
      <Route element={<Standalone />}>
        <Route path="students" lazy={page(() => import("./pages/Students"))} />
        <Route path="explore" lazy={page(() => import("./pages/Explore"))} />
        <Route path="profile/:id" lazy={page(() => import("./pages/Profile"))} />
        <Route path="post/:id" lazy={page(() => import("./pages/Detail"))} />
        <Route path="create" lazy={page(() => import("./pages/Create"))} />
        <Route path="create/story" lazy={page(() => import("./pages/CreateStory"))} />
        <Route path="likes" lazy={page(() => import("./pages/Likes"))} />
        <Route path="notifications" lazy={page(() => import("./pages/Notifications"))} />
        <Route path="events" lazy={page(() => import("./pages/Events"))} />
        <Route path="settings" lazy={page(() => import("./pages/Settings"))} />
        <Route path="*" lazy={page(() => import("./pages/NotFound"))} />
      </Route>
    </Route>,
  ),
);
function Routes() {
  const { reduce } = useLoop();
  return (
    <MotionConfig reducedMotion={reduce ? "always" : "user"}>
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
export default function App() {
  return (
    <AccountGate>
      <Routes />
    </AccountGate>
  );
}
