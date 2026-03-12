import { Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ScrollToTop } from "@/components/ScrollToTop";

import Index from "@/pages/Index";
import Designers from "@/pages/Designers";
import DesignerProfile from "@/pages/DesignerProfile";
import Favorites from "@/pages/Favorites";
import SharedFavorites from "@/pages/SharedFavorites";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ConfirmEmail from "@/pages/ConfirmEmail";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import Search from "@/pages/Search";
import Pricing from "@/pages/Pricing";
import HowItWorks from "@/pages/HowItWorks";
import WhyDesignerFinder from "@/pages/WhyDesignerFinder";
import WebdesignCityLanding from "@/pages/WebdesignCityLanding";
import NotFound from "@/pages/NotFound";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import ProfileEditor from "@/pages/dashboard/ProfileEditor";
import PortfolioManager from "@/pages/dashboard/PortfolioManager";
import ContactRequests from "@/pages/dashboard/ContactRequests";
import Settings from "@/pages/dashboard/Settings";
import MembershipManager from "@/pages/dashboard/MembershipManager";

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/designer" element={<Designers />} />
        <Route path="/designer/:categoryId" element={<Designers />} />
        <Route path="/designer/webdesign/:citySlug" element={<WebdesignCityLanding />} />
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

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
