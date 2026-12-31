// components/layout/MainLayout.jsx

import Navbar from "./Navbar";
import Footer from "./Footer";

const MainLayout = ({ children, showFooter = true, routeData = null }) => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar routeData={routeData} />

      <main className="flex-1">{children}</main>

      {showFooter && <Footer />}
    </div>
  );
};

export default MainLayout;
