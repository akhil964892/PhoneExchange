import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import HomePage from "./pages/HomePage";
import SellPage from "./pages/SellPage";
import PriceRevealPage from "./pages/PriceRevealPage";
import BuyPage from "./pages/BuyPage";
import PhoneDetailPage from "./pages/PhoneDetailPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";

import RepairBrandPage from "./pages/repair/RepairBrandPage";
import RepairModelPage from "./pages/repair/RepairModelPage";
import RepairIssuesPage from "./pages/repair/RepairIssuesPage";
import RepairEstimatePage from "./pages/repair/RepairEstimatePage";
import RepairBookingPage from "./pages/repair/RepairBookingPage";
import RepairAddressPage from "./pages/repair/RepairAddressPage";
import RepairSlotPage from "./pages/repair/RepairSlotPage";
import RepairStorePage from "./pages/repair/RepairStorePage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Navbar />
          <Routes>

            {/* ── Public ── */}
            <Route path="/"            element={<HomePage />} />
            <Route path="/sell"        element={<SellPage />} />
            <Route path="/sell/price"  element={<PriceRevealPage />} />
            <Route path="/buy"         element={<BuyPage />} />
            <Route path="/buy/:id"     element={<PhoneDetailPage />} />

            {/* ── Auth ── */}
            <Route path="/login"            element={<LoginPage />} />
            <Route path="/signup"           element={<SignupPage />} />
            <Route path="/forgot-password"  element={<ForgotPasswordPage />} />

            {/* ── Repair flow ── */}
            <Route path="/repair"           element={<RepairBrandPage />} />
            <Route path="/repair/model"     element={<RepairModelPage />} />
            <Route path="/repair/issues"    element={<RepairIssuesPage />} />
            <Route path="/repair/estimate"  element={<RepairEstimatePage />} />
            <Route path="/repair/book"      element={<RepairBookingPage />} />
            <Route path="/repair/address"   element={<RepairAddressPage />} />
            <Route path="/repair/slot"      element={<RepairSlotPage />} />
            <Route path="/repair/store"     element={<RepairStorePage />} />

            {/* ── Protected: customer ── */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />

            {/* ── Protected: admin ── */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

          </Routes>
        </div>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}

export default App;
