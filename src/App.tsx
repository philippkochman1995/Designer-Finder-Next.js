import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "@/integrations/router/compat";
import { AuthProvider } from "@/contexts/AuthContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ScrollToTop } from "@/components/ScrollToTop";
import Index from "./legacy-pages/Index";
import Designers from "./legacy-pages/Designers";
import DesignerProfile from "./legacy-pages/DesignerProfile";
import Favorites from "./legacy-pages/Favorites";
import SharedFavorites from "./legacy-pages/SharedFavorites";
import Login from "./legacy-pages/Login";
import Register from "./legacy-pages/Register";
import ConfirmEmail from "./legacy-pages/ConfirmEmail";
import ForgotPassword from "./legacy-pages/ForgotPassword";
import ResetPassword from "./legacy-pages/ResetPassword";
import Dashboard from "./legacy-pages/Dashboard";
import { DashboardLayout } from "./components/dashboard/DashboardLayout";
import ProfileEditor from "./legacy-pages/dashboard/ProfileEditor";
import PortfolioManager from "./legacy-pages/dashboard/PortfolioManager";
import ContactRequests from "./legacy-pages/dashboard/ContactRequests";
import Settings from "./legacy-pages/dashboard/Settings";
import MembershipManager from "./legacy-pages/dashboard/MembershipManager";
import Search from "./legacy-pages/Search";
import Pricing from "./legacy-pages/Pricing";
import HowItWorks from "./legacy-pages/HowItWorks";
import WhyDesignerFinder from "./legacy-pages/WhyDesignerFinder";
import Impressum from "./legacy-pages/Impressum";
import AGB from "./legacy-pages/AGB";
import Datenschutz from "./legacy-pages/Datenschutz";
import NotFound from "./legacy-pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <FavoritesProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/designer" element={<Designers />} />
            <Route path="/profil/:slug" element={<DesignerProfile />} />
            <Route path="/merkliste" element={<Favorites />} />
            <Route path="/merkliste/s/:shareCode" element={<SharedFavorites />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registrieren" element={<Register />} />
            <Route path="/confirm-email" element={<ConfirmEmail />} />
            <Route path="/passwort-vergessen" element={<ForgotPassword />} />
            <Route path="/passwort-zuruecksetzen" element={<ResetPassword />} />
            <Route path="/suche" element={<Search />} />
            <Route path="/preise" element={<Pricing />} />
            <Route path="/so-funktionierts" element={<WhyDesignerFinder />} />
            <Route path="/warum-designerfinder" element={<HowItWorks />} />
            <Route path="/impressum" element={<Impressum />} />
            <Route path="/agb" element={<AGB />} />
            <Route path="/datenschutz" element={<Datenschutz />} />
            
            {/* Protected Dashboard Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireDesigner>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="profil" element={<ProfileEditor />} />
              <Route path="portfolio" element={<PortfolioManager />} />
              <Route path="anfragen" element={<ContactRequests />} />
              <Route path="einstellungen" element={<Settings />} />
              <Route path="mitgliedschaft" element={<MembershipManager />} />
            </Route>

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </FavoritesProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
