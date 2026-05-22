import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GraduationCap, LogOut, User as UserIcon, Heart, Calendar, Command } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => {
    return location.pathname === path ? "text-indigo-600 font-semibold" : "text-slate-600 hover:text-indigo-600";
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 font-bold text-xl">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="tracking-tight text-slate-800">FindMy<span className="text-indigo-600">Tutor</span></span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {user?.role !== "tutor" ? (
              <Link to="/tutors" className={`text-sm font-medium transition ${isActive("/tutors")}`}>
                Search Tutors
              </Link>
            ) : (
              <Link to="/tutor" className={`text-sm font-medium transition ${isActive("/tutor")}`}>
                Find Students
              </Link>
            )}
            <Link to="/about" className={`text-sm font-medium transition ${isActive("/about")}`}>
              About
            </Link>
            <Link to="/contact" className={`text-sm font-medium transition ${isActive("/contact")}`}>
              Contact
            </Link>

            {user && (
              <span className="h-4 w-[1px] bg-slate-200" />
            )}

            {/* Role-based dashboard quicklinks */}
            {user?.role === "student" && (
              <>
                <Link to="/student" className={`text-sm font-medium transition ${isActive("/student")}`}>
                  Dashboard
                </Link>
                <Link to="/favorites" className={`text-sm font-medium transition ${isActive("/favorites")} flex items-center gap-1`}>
                  <Heart className="h-4 w-4" /> Favorites
                </Link>
              </>
            )}

            {user?.role === "tutor" && (
              <>
                <Link to="/tutor" className={`text-sm font-medium transition ${isActive("/tutor")}`}>
                  Inquiries
                </Link>
                <Link to="/tutor/profile" className={`text-sm font-medium transition ${isActive("/tutor/profile")}`}>
                  Configure Profile
                </Link>
              </>
            )}

            {user?.role === "admin" && (
              <Link to="/admin" className={`text-sm font-medium transition ${isActive("/admin")} flex items-center gap-1`}>
                <Command className="h-4 w-4" /> Admin Console
              </Link>
            )}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link 
                  to={user.role === "student" ? "/student/profile" : user.role === "tutor" ? "/tutor/profile" : "/admin"}
                  className="flex items-center space-x-2 text-slate-700 hover:text-indigo-600 transition"
                  id="profile-nav-link"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-slate-700 leading-tight">{user.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{user.role}</p>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-slate-500 hover:text-red-600 p-2 rounded-lg transition-colors flex items-center gap-1 text-sm"
                  title="Logout"
                  id="logout-btn"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-700 hover:text-indigo-600 text-sm font-medium px-3 py-2"
                  id="login-nav-btn"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white hover:bg-indigo-700 font-medium text-sm px-4 py-2 rounded-lg shadow-sm transition-all"
                  id="register-nav-btn"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
