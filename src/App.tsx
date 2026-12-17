import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, type Location } from "react-router-dom";
import DeviceShell from "@/components/DeviceShell";
import Index from "@/pages/Index";
import Onboarding from "@/pages/Onboarding";
import HowItWorks from "@/pages/HowItWorks";
import PostalCode from "@/pages/PostalCode";
import Home from "@/pages/Home";
import Points from "@/pages/Points";
import HistorialPunts from "@/pages/HistorialPunts";
import PointsActions from "@/pages/PointsActions";
import Premis from "@/pages/Premis";
import PremisCanjats from "@/pages/PremisCanjats";
import Agenda from "@/pages/Agenda";
import Evento from "@/pages/Evento";
import Noticias from "@/pages/Noticias";
import Comercos from "@/pages/Comercos";
import ComercDetall from "@/pages/ComercDetall";
import Scanner from "@/pages/Scanner";
import DemoQr from "@/pages/DemoQr";
import Challenge from "@/pages/Challenge";
import ScannerSuccess from "@/pages/ScannerSuccess";
import Login from "@/pages/Login";
import CheckEmail from "@/pages/CheckEmail";
import EmailOtpTemplate from "@/pages/EmailOtpTemplate";
import Profile from "@/pages/Profile";
import Invite from "@/pages/Invite";
import MyInvitations from "@/pages/MyInvitations";
import BusinessSignup from "@/pages/BusinessSignup";
import LegalDocument from "@/pages/LegalDocument";
import NotFound from "@/pages/NotFound";
import DesignSystem from "@/pages/DesignSystem";
import TopLoadingBar from "@/components/TopLoadingBar";
import RequireAuth from "@/components/RequireAuth";
import { LangProvider } from "@/contexts/LangContext";
import { LEGAL_ROUTES } from "@/data/legalRoutes";
import type { LegalDocumentId } from "@/types/legal";

const queryClient = new QueryClient();

interface LegalLocationState {
  backgroundLocation?: Location;
}

export const AppRoutes = () => {
  const location = useLocation();
  const backgroundLocation = (location.state as LegalLocationState | null)?.backgroundLocation;
  const legalDocumentId: LegalDocumentId | null = location.pathname === LEGAL_ROUTES.terms
    ? "conditions"
    : location.pathname === LEGAL_ROUTES.privacy ? "privacy" : null;

  return <>
    <Routes location={backgroundLocation ?? location}>
      <Route path="/" element={<Index />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/postal-code" element={<PostalCode />} />
      <Route path="/login" element={<Login />} />
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/email/otp" element={<EmailOtpTemplate />} />
      <Route path="/invite" element={<DeviceShell><Invite /></DeviceShell>} />
      <Route path="/my-invitations" element={<RequireAuth><DeviceShell><MyInvitations /></DeviceShell></RequireAuth>} />
      <Route path="/business-signup" element={<BusinessSignup />} />
      <Route path="/home" element={<DeviceShell><Home /></DeviceShell>} />
      <Route path="/home-registered" element={<DeviceShell><Home forceAuthState="authed" /></DeviceShell>} />
      <Route path="/points" element={<Points />} />
      <Route path="/points-history" element={<RequireAuth><DeviceShell><HistorialPunts /></DeviceShell></RequireAuth>} />
      <Route path="/points-actions" element={<DeviceShell><PointsActions /></DeviceShell>} />
      <Route path="/rewards" element={<DeviceShell><Premis /></DeviceShell>} />
      <Route path="/redeemed-rewards" element={<RequireAuth><DeviceShell><PremisCanjats /></DeviceShell></RequireAuth>} />
      <Route path="/events" element={<DeviceShell><Agenda /></DeviceShell>} />
      <Route path="/event" element={<Evento />} />
      <Route path="/news" element={<DeviceShell><Noticias /></DeviceShell>} />
      <Route path="/merchants" element={<DeviceShell><Comercos /></DeviceShell>} />
      <Route path="/merchants/:id" element={<DeviceShell><ComercDetall /></DeviceShell>} />
      <Route path="/repte" element={<DeviceShell><Challenge /></DeviceShell>} />
      <Route path="/demo-qr" element={<DeviceShell><DemoQr /></DeviceShell>} />
      <Route path="/scanner" element={<Scanner />} />
      <Route path="/scanner/success" element={<ScannerSuccess />} />
      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path={LEGAL_ROUTES.terms} element={<DeviceShell><LegalDocument documentId="conditions" /></DeviceShell>} />
      <Route path={LEGAL_ROUTES.privacy} element={<DeviceShell><LegalDocument documentId="privacy" /></DeviceShell>} />
      <Route path="/design-system" element={<DesignSystem />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    {backgroundLocation && legalDocumentId && <div className="pointer-events-auto fixed inset-0 z-[70] overflow-hidden bg-km0-beige-50">
      <DeviceShell><LegalDocument documentId={legalDocumentId} /></DeviceShell>
    </div>}
  </>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LangProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <TopLoadingBar />
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </LangProvider>
  </QueryClientProvider>
);

export default App;
