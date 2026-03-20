import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Suspense, lazy } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataProvider } from "@/components/DataProvider";
import { AuthProvider } from "@/components/AuthProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PageSkeleton } from "@/components/PageSkeleton";

// Lazy-loaded pages
const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Activate = lazy(() => import("./pages/Activate"));

// Internal
const InternalLayout = lazy(() => import("./layouts/InternalLayout"));
const InternalDashboard = lazy(() => import("./pages/internal/InternalDashboard"));
const InternalProjects = lazy(() => import("./pages/internal/InternalProjects"));
const InternalProjectDetail = lazy(() => import("./pages/internal/InternalProjectDetail"));
const InternalProfile = lazy(() => import("./pages/internal/InternalProfile"));
const InternalCosts = lazy(() => import("./pages/internal/InternalCosts"));
const InternalTeam = lazy(() => import("./pages/internal/InternalTeam"));
const InternalTimeline = lazy(() => import("./pages/internal/InternalTimeline"));
const InternalUsers = lazy(() => import("./pages/internal/InternalUsers"));
const InternalSettings = lazy(() => import("./pages/internal/InternalSettings"));
const InternalClients = lazy(() => import("./pages/internal/InternalClients"));

// Client
const ClientLayout = lazy(() => import("./layouts/ClientLayout"));
const ClientProjects = lazy(() => import("./pages/client/ClientProjects"));
const ClientProjectDetail = lazy(() => import("./pages/client/ClientProjectDetail"));
const ClientDocuments = lazy(() => import("./pages/client/ClientDocuments"));
const ClientTeam = lazy(() => import("./pages/client/ClientTeam"));
const ClientCalls = lazy(() => import("./pages/client/ClientCalls"));
const ClientTimeline = lazy(() => import("./pages/client/ClientTimeline"));
const ClientProfile = lazy(() => import("./pages/client/ClientProfile"));
const ClientSettings = lazy(() => import("./pages/client/ClientSettings"));

const queryClient = new QueryClient();

const SuspenseFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <p className="text-sm text-muted-foreground">Carregando...</p>
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="kl-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<SuspenseFallback />}>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/activate" element={<Activate />} />

                {/* Protected routes wrapped in DataProvider */}
                <Route path="/internal" element={
                  <ProtectedRoute expectedPortal="internal">
                    <DataProvider>
                      <InternalLayout />
                    </DataProvider>
                  </ProtectedRoute>
                }>
                  <Route index element={<Navigate to="/internal/dashboard" replace />} />
                  <Route path="dashboard" element={<InternalDashboard />} />
                  <Route path="projects" element={<InternalProjects />} />
                  <Route path="projects/:id" element={<InternalProjectDetail />} />
                  <Route path="costs" element={<InternalCosts />} />
                  <Route path="team" element={<InternalTeam />} />
                  <Route path="timeline" element={<InternalTimeline />} />
                  <Route path="users" element={<InternalUsers />} />
                  <Route path="clients" element={<InternalClients />} />
                  <Route path="settings" element={<InternalSettings />} />
                  <Route path="profile" element={<InternalProfile />} />
                </Route>

                <Route path="/client" element={
                  <ProtectedRoute expectedPortal="client">
                    <DataProvider>
                      <ClientLayout />
                    </DataProvider>
                  </ProtectedRoute>
                }>
                  <Route index element={<Navigate to="/client/projects" replace />} />
                  <Route path="projects" element={<ClientProjects />} />
                  <Route path="projects/:id" element={<ClientProjectDetail />} />
                  <Route path="documents" element={<ClientDocuments />} />
                  <Route path="team" element={<ClientTeam />} />
                  <Route path="calls" element={<ClientCalls />} />
                  <Route path="timeline" element={<ClientTimeline />} />
                  <Route path="settings" element={<ClientSettings />} />
                  <Route path="profile" element={<ClientProfile />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
