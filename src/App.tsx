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

// Lazy-loaded entry points (first load only)
const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Activate = lazy(() => import("./pages/Activate"));
const DesignSystem = lazy(() => import("./pages/DesignSystem"));
const Install = lazy(() => import("./pages/Install"));
const InternalLayout = lazy(() => import("./layouts/InternalLayout"));
const ClientLayout = lazy(() => import("./layouts/ClientLayout"));

// Direct imports: no Suspense flicker on sub-route navigation
import InternalDashboard from "./pages/internal/InternalDashboard";
import InternalProjects from "./pages/internal/InternalProjects";
import InternalProjectDetail from "./pages/internal/InternalProjectDetail";
import InternalProfile from "./pages/internal/InternalProfile";
import InternalCosts from "./pages/internal/InternalCosts";
import InternalTeam from "./pages/internal/InternalTeam";
import InternalTimeline from "./pages/internal/InternalTimeline";
import InternalUsers from "./pages/internal/InternalUsers";
import InternalSettings from "./pages/internal/InternalSettings";
import InternalClients from "./pages/internal/InternalClients";
import InternalChat from "./pages/internal/InternalChat";
import InternalAnalytics from "./pages/internal/InternalAnalytics";
import InternalProjectFinancial from "./pages/internal/InternalProjectFinancial";
import InternalAgenda from "./pages/internal/InternalAgenda";
import InternalSocialHub from "./pages/internal/InternalSocialHub";
import InternalDsAudit from "./pages/internal/InternalDsAudit";
import ClientDashboard from "./pages/client/ClientDashboard";
import ClientProjects from "./pages/client/ClientProjects";
import ClientProjectDetail from "./pages/client/ClientProjectDetail";
import ClientDocuments from "./pages/client/ClientDocuments";
import ClientTeam from "./pages/client/ClientTeam";
import ClientCalls from "./pages/client/ClientCalls";
import ClientTimeline from "./pages/client/ClientTimeline";
import ClientWeeklySummary from "./pages/client/ClientWeeklySummary";
import ClientProfile from "./pages/client/ClientProfile";
import ClientSettings from "./pages/client/ClientSettings";
import ClientApprovalsPage from "./pages/client/ClientApprovalsPage";
import ClientTickets from "./pages/client/ClientTickets";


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
                <Route path="/design-system" element={<DesignSystem />} />
                <Route path="/install" element={<Install />} />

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
                  <Route path="projects/:id/financial" element={<InternalProjectFinancial />} />
                  <Route path="costs" element={<InternalCosts />} />
                  <Route path="team" element={<InternalTeam />} />
                  <Route path="timeline" element={<InternalTimeline />} />
                  <Route path="users" element={<InternalUsers />} />
                  <Route path="clients" element={<InternalClients />} />
                  <Route path="settings" element={<InternalSettings />} />
                  <Route path="profile" element={<InternalProfile />} />
                  <Route path="chat" element={<InternalChat />} />
                  <Route path="chat/:conversationId" element={<InternalChat />} />
                  <Route path="analytics" element={<InternalAnalytics />} />
                  <Route path="agenda" element={<InternalAgenda />} />
                  <Route path="social-hub" element={<InternalSocialHub />} />
                  <Route path="ds-audit" element={<InternalDsAudit />} />
                </Route>

                <Route path="/client" element={
                  <ProtectedRoute expectedPortal="client">
                    <DataProvider>
                      <ClientLayout />
                    </DataProvider>
                  </ProtectedRoute>
                }>
                  <Route index element={<Navigate to="/client/dashboard" replace />} />
                  <Route path="dashboard" element={<ClientDashboard />} />
                  <Route path="projects" element={<ClientProjects />} />
                  <Route path="projects/:id" element={<ClientProjectDetail />} />
                  <Route path="documents" element={<ClientDocuments />} />
                  <Route path="team" element={<ClientTeam />} />
                  <Route path="calls" element={<ClientCalls />} />
                  <Route path="tickets" element={<ClientTickets />} />
                  <Route path="timeline" element={<ClientTimeline />} />
                  <Route path="weekly-summary" element={<ClientWeeklySummary />} />
                  <Route path="approvals" element={<ClientApprovalsPage />} />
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
