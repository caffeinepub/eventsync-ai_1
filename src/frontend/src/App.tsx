import { useEffect } from "react";
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
  Navigate,
} from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";

import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import CaptionsPage from "./pages/CaptionsPage";
import ProfilePage from "./pages/ProfilePage";
import AppLayout from "./components/AppLayout";
import ProfileSetupModal from "./components/ProfileSetupModal";

// ─── Auth Gate ───────────────────────────────────────────────────────────────

function AuthGate({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const showSetup = isAuthenticated && !profileLoading && isFetched && profile === null;

  // Default dark mode
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen aurora-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center animate-pulse-glow"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <span className="text-white text-xl">✦</span>
          </div>
          <p className="text-muted-foreground text-sm font-sans">Loading EventSync AI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  return (
    <>
      <AppLayout>{children}</AppLayout>
      <ProfileSetupModal
        open={showSetup}
        onComplete={() => {}}
      />
    </>
  );
}

// ─── Root Route ───────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

// ─── Landing ─────────────────────────────────────────────────────────────────

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPageWrapper,
});

function LandingPageWrapper() {
  const { identity, isInitializing } = useInternetIdentity();

  // Default dark mode
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen aurora-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center animate-pulse-glow"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <span className="text-white text-xl">✦</span>
          </div>
          <p className="text-muted-foreground text-sm font-sans">Loading...</p>
        </div>
      </div>
    );
  }

  if (identity) {
    return <Navigate to="/dashboard" />;
  }

  return <LandingPage />;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: () => (
    <AuthGate>
      <DashboardPage />
    </AuthGate>
  ),
});

// ─── Events ──────────────────────────────────────────────────────────────────

const eventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/events",
  component: () => (
    <AuthGate>
      <EventsPage />
    </AuthGate>
  ),
});

const eventDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/events/$eventId",
  component: () => (
    <AuthGate>
      <EventDetailPage />
    </AuthGate>
  ),
});

// ─── Captions ────────────────────────────────────────────────────────────────

const captionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/captions",
  component: () => (
    <AuthGate>
      <CaptionsPage />
    </AuthGate>
  ),
});

// ─── Profile ─────────────────────────────────────────────────────────────────

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: () => (
    <AuthGate>
      <ProfilePage />
    </AuthGate>
  ),
});

// ─── Router ──────────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  indexRoute,
  dashboardRoute,
  eventsRoute,
  eventDetailRoute,
  captionsRoute,
  profileRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
