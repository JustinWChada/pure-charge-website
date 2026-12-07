import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import { SiteShell, usePageMeta } from "@/components/site-shell";
import { ContentProvider, useContentState } from "@/lib/content";
import { getAdminToken } from "@/lib/api";
import { AdminPage } from "@/pages/admin/admin";
import { AdminLoginPage } from "@/pages/admin/login";
import { AcceptInvitePage } from "@/pages/accept-invite";
import { BrandsPage } from "@/pages/brands";
import { ContactPage } from "@/pages/contact";
import { FaqsPage } from "@/pages/faqs";
import { GalleryPage } from "@/pages/gallery";
import { HomePage } from "@/pages/home";
import { PricingPage } from "@/pages/pricing";
import { PrivacyPolicyPage } from "@/pages/privacy-policy";
import { ServicesPage } from "@/pages/services";
import { TermsConditionsPage } from "@/pages/terms-and-conditions";
import { TipsPage } from "@/pages/tips";
import { TipsPostPage } from "@/pages/tips-post";
import { WhyUsPage } from "@/pages/why-us";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout() {
  const { content, loading, error, reload } = useContentState();

  if (loading) {
    return (
      <div className="boot-screen">
        <span className="boot-mark">PureCharge</span>
        <p>Loading…</p>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="boot-screen">
        <span className="boot-mark">PureCharge</span>
        <p>{error ?? "Could not load site content."}</p>
        <button type="button" className="boot-retry" onClick={() => void reload()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}

function NotFoundPage() {
  usePageMeta("Page not found | PureCharge Climate Systems");
  return (
    <section className="page-intro">
      <div className="content-width">
        <div className="page-heading">
          <p className="eyebrow">404</p>
          <h1>Page not found.</h1>
          <p>The page you are looking for doesn’t exist or has been moved.</p>
        </div>
      </div>
    </section>
  );
}

function RequireAdmin({ children }) {
  if (!getAdminToken()) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/accept-invite" element={<AcceptInvitePage />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminPage />
            </RequireAdmin>
          }
        />
        <Route
          element={
            <ContentProvider>
              <PublicLayout />
            </ContentProvider>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="brands" element={<BrandsPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="why-us" element={<WhyUsPage />} />
          <Route path="tips" element={<TipsPage />} />
          <Route path="tips/:slug" element={<TipsPostPage />} />
          <Route path="faqs" element={<FaqsPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="terms-and-conditions" element={<TermsConditionsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
