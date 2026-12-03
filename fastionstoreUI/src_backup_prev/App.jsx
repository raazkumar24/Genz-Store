import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import User from "./pages/User";
import Navbar from "./components/Navbar";
import AdminRoute from "./components/AdminRoute";
import ProductList from "./admin/Productlist";
import ProductEdit from "./admin/ProductEdit";
import CollectionsEdit from "./admin/CollectionsEdit";
import HeroShowcaseEdit from "./admin/HeroShowcaseEdit";
import NotFound from "./pages/NotFound";
import Collection from "./pages/Collection";
import Dashboard from "./admin/Dashboard";
import AdminLayout from "./admin/AdminLayout";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import { ProductProvider } from "./context/ProductProvider";
import { CartProvider } from "./context/CartProvider";
import { WishlistProvider } from "./context/WishlistProvider";
import { ToastProvider } from "./context/ToastProvider";

import NewArrivals from "./pages/NewArrivals";
import Sale from "./pages/Sale";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Footer from "./components/Footer";
import { routeVariants } from "./utils/motion";

function AnimatedRouteWrapper({ children }) {
  return (
    <motion.div
      variants={routeVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="page-reveal w-full"
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Outline filter for .text-stroke numerals (clean edges, no overlapping contours) */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
        <filter id="genz-outline" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="inner" />
          <feComposite in="SourceGraphic" in2="inner" operator="out" />
        </filter>
      </svg>
      {!isAdminRoute && <Navbar />}
      <main className={`flex-grow ${isAdminRoute ? "h-screen overflow-hidden" : "min-h-[90vh]"}`}>
        {/* Scroll to top once the old page has faded out, so it never jumps mid-transition */}
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}>
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <AnimatedRouteWrapper>
                  <Home />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/new-arrivals"
              element={
                <AnimatedRouteWrapper>
                  <NewArrivals />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/sale"
              element={
                <AnimatedRouteWrapper>
                  <Sale />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/summer-blowout"
              element={
                <AnimatedRouteWrapper>
                  <Sale />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/about"
              element={
                <AnimatedRouteWrapper>
                  <About />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/contact"
              element={
                <AnimatedRouteWrapper>
                  <Contact />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/products/:productId"
              element={
                <AnimatedRouteWrapper>
                  <ProductDetails />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/collections/:collectionName"
              element={
                <AnimatedRouteWrapper>
                  <Collection />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/login"
              element={
                <AnimatedRouteWrapper>
                  <Login />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/register"
              element={
                <AnimatedRouteWrapper>
                  <Register />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/profile"
              element={
                <AnimatedRouteWrapper>
                  <User />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/cart"
              element={
                <AnimatedRouteWrapper>
                  <Cart />
                </AnimatedRouteWrapper>
              }
            />
            <Route
              path="/wishlist"
              element={
                <AnimatedRouteWrapper>
                  <Wishlist />
                </AnimatedRouteWrapper>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/*"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<ProductList />} />
              <Route path="products/new" element={<ProductEdit />} />
              <Route path="products/edit/:productId" element={<ProductEdit />} />
              <Route path="collections" element={<CollectionsEdit />} />
              <Route path="hero-showcase" element={<HeroShowcaseEdit />} />
              <Route path="*" element={<Dashboard />} />
            </Route>

            <Route
              path="*"
              element={
                <AnimatedRouteWrapper>
                  <NotFound />
                </AnimatedRouteWrapper>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <ProductProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </ProductProvider>
    </ToastProvider>
  );
}

export default App;
