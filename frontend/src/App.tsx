import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { useAuth } from "./hooks/useAuth";
import { AuthPage } from "./pages/AuthPage";
import { CreateEventPage } from "./pages/CreateEventPage";
import { DashboardPage } from "./pages/DashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { VoteEventPage } from "./pages/VoteEventPage";
import { ProtectedRoute } from "./routing/ProtectedRoute";

const disableAuth = import.meta.env.VITE_DISABLE_AUTH === "true";

function ProtectedShell({ children }: { children: ReactNode }) {
  if (disableAuth) {
    return <AppLayout>{children}</AppLayout>;
  }

  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  const { isAuthenticated, status } = useAuth();

  return (
    <Routes>
      <Route
        path="/auth"
        element={
          disableAuth || isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage />
          )
        }
      />

      <Route
        path="/"
        element={
          <ProtectedShell>
            <DashboardPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/events/new"
        element={
          <ProtectedShell>
            <CreateEventPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/events/:eventId/vote"
        element={
          disableAuth || status === "authenticated" ? (
            <AppLayout>
              <VoteEventPage />
            </AppLayout>
          ) : (
            <VoteEventPage />
          )
        }
      />

      {/* Dev-friendly aliases */}
      <Route path="/create" element={<Navigate to="/events/new" replace />} />
      <Route path="/poll/:eventId" element={<NavigateToVote />} />

      <Route
        path="/polls/new"
        element={<Navigate to="/events/new" replace />}
      />
      <Route path="/polls/:eventId/vote" element={<VoteEventPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function NavigateToVote() {
  const eventId = window.location.pathname.split("/").pop();
  return <Navigate to={`/events/${eventId}/vote`} replace />;
}
