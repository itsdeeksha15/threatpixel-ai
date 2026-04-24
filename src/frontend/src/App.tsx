import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Layout } from "./components/Layout";

// ─── Lazy pages ───────────────────────────────────────────────────────────────

const ScanPage = lazy(() => import("./pages/ScanPage"));
const ScanResultPage = lazy(() => import("./pages/ScanResultPage"));
const MitigationPage = lazy(() => import("./pages/MitigationPage"));
const LogsPage = lazy(() => import("./pages/LogsPage"));

// ─── Routes ───────────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <Layout
      title="SCAN INTERFACE"
      subtitle="Upload image for steganography analysis"
    >
      <Suspense fallback={<PageLoader />}>
        <ScanPage />
      </Suspense>
    </Layout>
  ),
});

const scanResultRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/scan/$scanId",
  component: () => (
    <Layout title="ANALYSIS RESULTS" subtitle="Threat detection report">
      <Suspense fallback={<PageLoader />}>
        <ScanResultPage />
      </Suspense>
    </Layout>
  ),
});

const logsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/logs",
  component: () => (
    <Layout
      title="SCAN HISTORY"
      subtitle="Immutable blockchain-style audit log"
    >
      <Suspense fallback={<PageLoader />}>
        <LogsPage />
      </Suspense>
    </Layout>
  ),
});

const mitigationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/mitigate",
  component: () => (
    <Layout
      title="THREAT MITIGATION"
      subtitle="Select and apply steganography removal techniques"
    >
      <Suspense fallback={<PageLoader />}>
        <MitigationPage />
      </Suspense>
    </Layout>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  scanResultRoute,
  logsRoute,
  mitigationRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── Loading fallback ─────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex items-center gap-3 font-mono text-sm text-muted-foreground">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse-threat" />
        Initializing...
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  return <RouterProvider router={router} />;
}
