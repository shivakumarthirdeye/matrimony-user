import { lazy, Suspense, useEffect } from "react";
import { Outlet, Route, Routes, useNavigate, useOutletContext } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Logout from "./features/auth/pages/Logout";
import Home from "./features/home/pages/Home";
import InterestedProfiles from "./features/interests/pages/InterestedProfiles";
import { InterestProvider } from "./features/interests/InterestProvider";
import { NotificationProvider } from "./features/notifications/NotificationProvider";
import NotificationPage from "./features/notifications/pages/NotificationPage";
import ConnectionProvider from "./features/connections/ConnectionProvider";
import ConnectionPage from "./features/connections/pages/ConnectionPage";
import Search from "./features/home/pages/Search";
import MatchesListPage from "./features/home/pages/MatchesListPage";
import EditProfile from "./features/profile/pages/EditProfile";
import Profile from "./features/profile/pages/Profile";
import ProfileViewers from "./features/profile/pages/ProfileViewers";
import VerifyProfilePicture from "./features/profile/pages/VerifyProfilePicture";
// VerifyProfilePictureSelfie asks the server which face check this member gets:
// the Surepass selfie check, or the AWS live check (VerifyProfilePictureRekognition).
import VerifyProfilePictureSelfie from "./features/profile/pages/VerifyProfilePictureSelfie";
import VerifyRelativePicture from "./features/profile/pages/VerifyRelativePicture";
import VendorServices from "./features/vendor/pages/VendorServices";
import OnboardingApp from "./onboarding/OnboardingApp";
import ProtectedRoute from "./routes/ProtectedRoute";
import ProfileDetailPage from "./features/partnerProfile/pages/ProfileDetailPage";
import MembershipPage from "./features/membership/pages/MembershipPage";
import ChatProvider from "./features/chat/ChatProvider";
import { LogoLoading } from "./components/ui/Skeleton";
import StaticInfoPage from "./features/static/StaticInfoPage";
const AboutPage = lazy(() => import("./features/static/pages/AboutPage"));
const ContactPage = lazy(() => import("./features/static/pages/ContactPage"));
const ChatPage = lazy(() => import("./features/chat/pages/ChatPage"));
const ChatDesignPreview = import.meta.env.DEV
  ? lazy(() => import("./features/chat/dev/ChatDesignPreview"))
  : null;

import Settings from "./features/settings/pages/Settings";
import DeleteAccount from "./features/settings/pages/DeleteAccount";
const HypersignAadhaarTest = lazy(() => import("./features/verification/HypersignAadhaarTest"));
const AppLayout = ({ showFooter = true }) => {
  const routeData = useOutletContext();

  return (
    <MainLayout showFooter={showFooter} routeData={routeData}>
      <Outlet context={routeData} />
    </MainLayout>
  );
};

const HomeRoute = () => {
  const { dashboard } = useOutletContext();
  return <Home dashboard={dashboard} />;
};

const ProfileRoute = () => {
  const { profile } = useOutletContext();
  return <Profile profile={profile} />;
};

const EditProfileRoute = () => {
  const { profile } = useOutletContext();
  return <EditProfile profile={profile} />;
};

const NavigationHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.origin);
      if (url.origin !== window.location.origin || url.hash) return;
      event.preventDefault();
navigate(`${url.pathname}${url.search}`, {
  replace: false,
});
      window.scrollTo({ top: 0 });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  return null;
};

const AppRoutes = () => (
  <>
    <NavigationHandler />
    <Routes>
      {/* Public routes: onboarding and logout remain outside protected routes. */}
      <Route path="/onboarding/*" element={<OnboardingApp />} />
      <Route path="/logout/*" element={<Logout />} />
      <Route path="/verify-relative/:token" element={<VerifyRelativePicture />} />
      {ChatDesignPreview ? <Route path="/__chat-preview" element={<Suspense fallback={null}><ChatDesignPreview /></Suspense>} /> : null}

      {/* Protected application routes. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<InterestProvider />}>
          <Route element={<NotificationProvider />}>
            <Route element={<ChatProvider />}>
              <Route element={<ConnectionProvider />}>
                <Route element={<AppLayout />}>
                  <Route index element={<HomeRoute />} />
                  <Route path="dashboard" element={<HomeRoute />} />
                  <Route
                    path="about"
                    element={
                      <Suspense fallback={<LogoLoading />}>
                        <AboutPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="contact"
                    element={
                      <Suspense fallback={<LogoLoading />}>
                        <ContactPage />
                      </Suspense>
                    }
                  />
                  <Route path="privacy" element={<StaticInfoPage type="privacy" />} />
                  <Route path="terms" element={<StaticInfoPage type="terms" />} />
                  <Route path="refund" element={<StaticInfoPage type="refund" />} />
                  <Route path="help" element={<StaticInfoPage type="help" />} />
                  <Route path="report" element={<StaticInfoPage type="report" />} />
                  <Route path="*" element={<HomeRoute />} />
                </Route>
                <Route element={<AppLayout showFooter={false} />}>
                  <Route path="profile" element={<ProfileRoute />} />
                  <Route path="profile/viewers" element={<ProfileViewers />} />
                  <Route path="user/:id" element={<ProfileDetailPage />} />
                  <Route path="profile/verify-picture" element={<VerifyProfilePicture />} />
                  <Route path="profile/verify-picture-aws" element={<VerifyProfilePictureSelfie />} />
                  <Route path="profile/edit" element={<EditProfileRoute />} />
                  <Route path="search" element={<Search initialFilters={null} />} />
                  <Route path="matches/premium" element={<MatchesListPage key="premium" variant="premium" />} />
                  <Route path="matches/new" element={<MatchesListPage key="new" variant="new" />} />
                  <Route path="interest" element={<InterestedProfiles />} />
                  <Route path="membership" element={<MembershipPage />} />
                  <Route path="connection" element={<ConnectionPage />} />
                  <Route path="notifications" element={<NotificationPage />} />
                  <Route path="chat" element={<Suspense fallback={<LogoLoading />}><ChatPage /></Suspense>} />
                  <Route path="vendor-service" element={<VendorServices />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="settings/delete-account" element={<DeleteAccount />} />
                  <Route
                    path="hypersign-aadhaar-test"
                    element={
                      <Suspense fallback={<LogoLoading />}>
                        <HypersignAadhaarTest />
                      </Suspense>
                    }
                  />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Route>
    </Routes>
  </>
);

export default AppRoutes;
