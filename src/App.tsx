import React from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";

// Import Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tutors from "./pages/Tutors";
import TutorDetails from "./pages/TutorDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";

// Import Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import Favorites from "./pages/student/Favorites";
import StudentProfile from "./pages/student/StudentProfile";

// Import Tutor Pages
import TutorDashboard from "./pages/tutor/TutorDashboard";
import ManageProfile from "./pages/tutor/ManageProfile";

// Import Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";

// Auth Shield for authentication
function RequiredAuth({ children, roles }: { children: React.ReactNode; roles?: ("student" | "tutor" | "admin")[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-center font-bold text-slate-500 animate-pulse text-xs">Authenticating session...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // Redirect role violations back to Home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/tutors" element={<Tutors />} />
              <Route path="/tutors/:id" element={<TutorDetails />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />

              {/* Student Routes */}
              <Route 
                path="/student" 
                element={
                  <RequiredAuth roles={["student"]}>
                    <StudentDashboard />
                  </RequiredAuth>
                } 
              />
              <Route 
                path="/favorites" 
                element={
                  <RequiredAuth roles={["student"]}>
                    <Favorites />
                  </RequiredAuth>
                } 
              />
              <Route 
                path="/student/profile" 
                element={
                  <RequiredAuth roles={["student"]}>
                    <StudentProfile />
                  </RequiredAuth>
                } 
              />

              {/* Tutor Routes */}
              <Route 
                path="/tutor" 
                element={
                  <RequiredAuth roles={["tutor"]}>
                    <TutorDashboard />
                  </RequiredAuth>
                } 
              />
              <Route 
                path="/tutor/profile" 
                element={
                  <RequiredAuth roles={["tutor"]}>
                    <ManageProfile />
                  </RequiredAuth>
                } 
              />

              {/* Admin Routes */}
              <Route 
                path="/admin" 
                element={
                  <RequiredAuth roles={["admin"]}>
                    <AdminDashboard />
                  </RequiredAuth>
                } 
              />

              {/* Fallback routing redirects to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}
