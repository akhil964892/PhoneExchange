import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench, TrendingUp, ShoppingBag, Menu, X,
  MessageCircle, Phone, LogIn, UserPlus,
  LogOut, LayoutDashboard, ChevronDown, User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { label: "Repair", path: "/repair", icon: <Wrench className="w-4 h-4" />, highlight: true },
    { label: "Sell", path: "/sell", icon: <TrendingUp className="w-4 h-4" /> },
    { label: "Buy", path: "/buy", icon: <ShoppingBag className="w-4 h-4" /> },
  ];

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate("/");
  };

  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <nav className="sticky top-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 bg-[#00E599] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <Phone className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-lg" style={{ fontFamily: "Outfit, sans-serif" }}>
              PhoneXchange
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  isActive(item.path)
                    ? "bg-[#00E599]/10 text-[#00E599]"
                    : item.highlight
                    ? "text-[#00E599] hover:bg-[#00E599]/10"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon}
                {item.label}
                {item.highlight && (
                  <span className="text-xs bg-[#00E599] text-black px-1.5 py-0.5 rounded-full font-bold">
                    #1
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              /* User menu */
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 hover:border-[#00E599]/40 transition-colors duration-200"
                >
                  <div className="w-7 h-7 bg-[#00E599]/15 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-[#00E599]" />
                  </div>
                  <span className="text-sm font-medium text-white max-w-[100px] truncate">
                    {user.name}
                  </span>
                  {user.role === "admin" && (
                    <span className="text-xs bg-[#00E599] text-black px-1.5 py-0.5 rounded-full font-bold">
                      Admin
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 bg-[#111] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-white/5">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>
                      <button
                        onClick={() => { navigate(dashboardPath); setUserMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#00E599]" />
                        {user.role === "admin" ? "Admin Panel" : "My Bookings"}
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/5"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </button>
                <button
                  onClick={() => navigate("/signup")}
                  className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5"
                >
                  <UserPlus className="w-4 h-4" />
                  Sign Up
                </button>
              </>
            )}

            <a
              href="https://wa.me/919430203515"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 btn-secondary text-sm py-2.5 px-4"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-gray-400 hover:text-white transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-[#111] border-b border-white/5"
          >
            <div className="px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => { navigate(item.path); setMobileOpen(false); }}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
                    isActive(item.path)
                      ? "bg-[#00E599]/10 text-[#00E599]"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {item.highlight && (
                    <span className="text-xs bg-[#00E599] text-black px-1.5 py-0.5 rounded-full font-bold ml-auto">
                      Best Service
                    </span>
                  )}
                </button>
              ))}

              <div className="pt-2 border-t border-white/5 space-y-1">
                {user ? (
                  <>
                    <div className="px-4 py-2">
                      <p className="text-sm font-semibold text-white">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    <button
                      onClick={() => { navigate(dashboardPath); setMobileOpen(false); }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#00E599]" />
                      {user.role === "admin" ? "Admin Panel" : "My Bookings"}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { navigate("/login"); setMobileOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LogIn className="w-4 h-4" /> Login
                    </button>
                    <button
                      onClick={() => { navigate("/signup"); setMobileOpen(false); }}
                      className="btn-primary flex items-center gap-2 text-sm py-3 px-4 w-full justify-center"
                    >
                      <UserPlus className="w-4 h-4" /> Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Close user menu on outside click */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </nav>
  );
};

export default Navbar;
