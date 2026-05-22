import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Mail, Lock, Sparkles, GraduationCap } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      
      // Redirect based on role
      if (loggedInUser.role === "admin") {
        navigate("/admin");
      } else if (loggedInUser.role === "tutor") {
        navigate("/tutor");
      } else {
        navigate("/student");
      }
    } catch (err: any) {
      setError(err.message || "Invalid authentication credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Diagnostic helper to auto-fill mock user roles for quick testing!
  const handlePrefillType = (role: "student" | "tutor" | "admin") => {
    if (role === "admin") {
      setEmail("admin@findmytutor.com");
      setPassword("admin123");
    } else if (role === "tutor") {
      setEmail("rajesh@findmytutor.com");
      setPassword("admin123");
    } else {
      setEmail("arun@student.com");
      setPassword("admin123");
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800">Welcome Back</h2>
          <p className="text-sm text-slate-500 mt-1">
            Access your student, tutor, or admin panel.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded text-red-700 text-xs font-semibold leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="login-form">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">
              Email Address / ID
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-400" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., student@student.com"
                className="pl-9 w-full border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder-slate-400 bg-slate-50/50"
                id="login-email-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4 w-4 text-slate-400" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9 w-full border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder-slate-400 bg-slate-50/50"
                id="login-password-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl transition duration-150 shadow-sm mt-2 flex items-center justify-center gap-2 cursor-pointer text-sm"
            id="login-submit-btn"
          >
            {loading ? "Authenticating Session..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500 font-medium">
          New here?{" "}
          <Link to="/register" className="text-indigo-600 font-bold hover:underline">
            Create an account
          </Link>
        </p>

        {/* RECRUITER QUICK-LOGIN ACCESS */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3 flex items-center justify-center gap-1">
            <Sparkles className="h-3 w-3 text-yellow-500" /> Student Portfolio Quick Testing Credentials
          </p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <button
              onClick={() => handlePrefillType("student")}
              className="px-2 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/50 text-indigo-700 text-[10px] font-bold"
              id="prefill-student"
            >
              As Student
            </button>
            <button
              onClick={() => handlePrefillType("tutor")}
              className="px-2 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 border border-green-200/50 text-green-700 text-[10px] font-bold"
              id="prefill-tutor"
            >
              As Tutor
            </button>
            <button
              onClick={() => handlePrefillType("admin")}
              className="px-2 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200/50 text-purple-700 text-[10px] font-bold"
              id="prefill-admin"
            >
              As Admin
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-2">
            Preset accounts are seeded locally with password: <strong>admin123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
