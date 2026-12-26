import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from "react-router";
import { MotionConfig } from "motion/react";
import { GuestProvider } from "./context";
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
      <Route element={<Standalone />}>
        <Route path="students" lazy={page(() => import("./pages/Students"))} />
        <Route path="explore" lazy={page(() => import("./pages/Explore"))} />
        <Route path="profile/:id" lazy={page(() => import("./pages/Profile"))} />
        <Route path="post/:id" lazy={page(() => import("./pages/Detail"))} />
        <Route path="events" lazy={page(() => import("./pages/Events"))} />
        <Route path="*" lazy={page(() => import("./pages/NotFound"))} />
      </Route>
    </Route>,
  ),
);
export default function App() {
  return (
    <GuestProvider>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </GuestProvider>
  );
}
