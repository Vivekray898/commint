import { Suspense, lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import Home from "./pages/Home";
import { RouteFallback } from "./components/PageLoading";
import { RequireAuth, RequireRole } from "./auth/guards";

// Home is the first paint; every other surface is split out so a guest reading
// a thread never downloads the composer or the admin panel.
const Library = lazy(() => import("./pages/Library"));
const PaperView = lazy(() => import("./pages/PaperView"));
const Category = lazy(() => import("./pages/Category"));
const Forum = lazy(() => import("./pages/Forum"));
const Topic = lazy(() => import("./pages/Topic"));
const NewDiscussion = lazy(() => import("./pages/NewDiscussion"));
const Guidelines = lazy(() => import("./pages/Guidelines"));
const Staff = lazy(() => import("./pages/Staff"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const Discover = lazy(() => import("./pages/Discover"));
const Search = lazy(() => import("./pages/Search"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Contact = lazy(() => import("./pages/Contact"));
const Login = lazy(() => import("./pages/Login"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Register = lazy(() => import("./pages/Register"));
const NotFound = lazy(() => import("./pages/NotFound"));
const UserPanel = lazy(() => import("./pages/panel/UserPanel"));
const ModeratorPanel = lazy(() => import("./pages/panel/ModeratorPanel"));
const AdminPanel = lazy(() => import("./pages/panel/AdminPanel"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "pyqs", element: <Library mode="pyq" /> },
      { path: "pyqs/:course", element: <Library mode="pyq" /> },
      { path: "pyqs/:course/:year", element: <Library mode="pyq" /> },
      { path: "pyqs/:course/:year/:semester", element: <Library mode="pyq" /> },
      {
        path: "pyqs/:course/:year/:semester/:subject",
        element: <Library mode="pyq" />,
      },
      { path: "syllabus", element: <Library mode="syllabus" /> },
      { path: "syllabus/:course", element: <Library mode="syllabus" /> },
      { path: "syllabus/:course/:semester", element: <Library mode="syllabus" /> },
      {
        path: "syllabus/:course/:semester/:subject",
        element: <Library mode="syllabus" />,
      },
      { path: "paper/:paperId", element: <PaperView /> },
      { path: "category/:slug", element: <Category /> },
      { path: "forum/:slug", element: <Forum /> },
      { path: "topic/:slug", element: <Topic /> },
      {
        path: "new",
        element: (
          <RequireAuth>
            <NewDiscussion />
          </RequireAuth>
        ),
      },
      { path: "guidelines", element: <Guidelines /> },
      { path: "staff", element: <Staff /> },
      { path: "leaderboard", element: <Leaderboard /> },
      { path: "discover", element: <Discover /> },
      { path: "search", element: <Search /> },
      { path: "privacy", element: <Privacy /> },
      { path: "contact", element: <Contact /> },
      {
        path: "panel",
        element: (
          <RequireAuth>
            <UserPanel />
          </RequireAuth>
        ),
      },
      {
        path: "panel/moderator",
        element: (
          <RequireRole min="moderator">
            <ModeratorPanel />
          </RequireRole>
        ),
      },
      {
        path: "panel/admin",
        element: (
          <RequireRole min="admin">
            <AdminPanel />
          </RequireRole>
        ),
      },
    ],
  },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/password-forget", element: <ForgotPassword /> },
  { path: "/password-reset", element: <ResetPassword /> },
  { path: "*", element: <NotFound /> },
]);

export function Router() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
