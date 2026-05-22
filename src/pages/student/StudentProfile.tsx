import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { User, Phone, Lock, Save, Sparkles, CheckCircle } from "lucide-react";

export default function StudentProfile() {
  const { user, updateLocalProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (password && password !== confirmPassword) {
      setError("Validation failed: Typed passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const payload: any = { name, phone };
      if (password) payload.password = password;

      await updateLocalProfile(payload);
      setSuccess("Account profile updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.message || "Failed to modify dashboard specs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 pb-4 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Dashboard / Student Setting</span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Configure Profile</h1>
          <p className="text-slate-500 text-sm mt-1">Configure your personal name, valid telephone indices, or modify password parameters.</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          
          {success && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 rounded text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5" /> {success}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-750 border-l-4 border-red-500 rounded text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" id="profile-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Arun Kumar"
                    className="pl-9 w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                    id="profile-name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Contact Phone</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Phone className="h-4 w-4 text-slate-400" />
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="90000 11111"
                    className="pl-9 w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                    id="profile-phone"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Contact Email (Protected)</label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full border border-slate-100 bg-slate-100 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-400 cursor-not-allowed"
                id="profile-email"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Your email cannot be altered as it marks your session index.</span>
            </div>

            <div className="border-t border-slate-100 pt-5 mt-5">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-blue-600" /> Change Security Password
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">New Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave empty to keep secure preset"
                    className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                    id="profile-new-password"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                    id="profile-confirm-password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-xs mt-6"
              id="profile-submit"
            >
              <Save className="h-4 w-4" />
              {loading ? "Recording parameters..." : "Update Settings"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
