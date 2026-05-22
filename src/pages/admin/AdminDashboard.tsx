import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { User, AnalyticsCounts } from "../../types";
import { Link } from "react-router-dom";
import { Command, Users, GraduationCap, ShieldAlert, Trash2, ArrowLeft, RefreshCw, BarChart } from "lucide-react";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsCounts | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadAdminData() {
    setLoading(true);
    setFeedback(null);
    try {
      // 1. Fetch counts
      const analRes = await api.get("/admin/analytics");
      setAnalytics(analRes.data);

      // 2. Fetch users list
      const userRes = await api.get("/admin/users");
      setUsers(userRes.data);
    } catch (err) {
      console.error("Failed to load admin controls", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (confirm("Are you absolutely sure you want to terminate this user profile? This action deletes all associate portfolios, inquiries, evaluations and reviews irreversibly!")) {
      try {
        const response = await api.delete(`/admin/users/${userId}`);
        setFeedback(response.data.message);
        
        // Remove from local list and update statistics
        setUsers(users.filter(u => u._id !== userId));
        loadAdminData();
      } catch (err: any) {
        setFeedback(err.response?.data?.error || "User termination failed.");
      }
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER PANEL */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest bg-red-50 py-1 px-3.5 rounded-full">Security Operations</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Admin Console Panel</h1>
            <p className="text-slate-500 text-xs mt-1">Audit fake registrations, monitor user metrics, and flush reported list profiles.</p>
          </div>

          <button
            onClick={loadAdminData}
            className="bg-white hover:bg-slate-50 transition border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="admin-refresh"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Indexes
          </button>
        </div>

        {/* FEEDBACK STATUS */}
        {feedback && (
          <div className="mb-6 p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-600 rounded text-xs font-semibold shadow-xs">
            {feedback}
          </div>
        )}

        {/* ANALYTICS CARD GRID */}
        {analytics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-5 border border-slate-200 rounded-2xl text-center shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Total Students</span>
              <p className="text-3xl font-black text-slate-800 leading-none">{analytics.totalStudents}</p>
            </div>
            
            <div className="bg-white p-5 border border-slate-200 rounded-2xl text-center shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Total Tutors</span>
              <p className="text-3xl font-black text-slate-800 leading-none">{analytics.totalTutors}</p>
            </div>

            <div className="bg-white p-5 border border-slate-200 rounded-2xl text-center shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Filled Portfolios</span>
              <p className="text-3xl font-black text-slate-800 leading-none">{analytics.totalProfilesFilled}</p>
            </div>

            <div className="bg-white p-5 border border-slate-200 rounded-2xl text-center shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Inquiries Transacted</span>
              <p className="text-3xl font-black text-slate-800 leading-none">{analytics.totalInquiries}</p>
            </div>
          </div>
        )}

        {/* USERS ROSTER REGISTRY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" /> Active Registry Users ({users.length})
          </h2>

          {loading ? (
            <div className="text-center font-bold text-slate-400 py-12 animate-pulse text-xs">Loading admin context...</div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Email Channel</th>
                    <th className="py-3 px-4">Telephone</th>
                    <th className="py-3 px-4">Account Role</th>
                    <th className="py-3 px-4">Created On</th>
                    <th className="py-3 px-4 text-right">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {users.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/40 transition-colors" id={`row-${item._id}`}>
                      <td className="py-4 px-4 font-bold text-slate-800">{item.name}</td>
                      <td className="py-4 px-4">{item.email}</td>
                      <td className="py-4 px-4">{item.phone}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide leading-none ${
                          item.role === "admin"
                            ? "bg-purple-50 text-purple-700 border border-purple-100"
                            : item.role === "tutor"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-blue-50 text-blue-700 border border-blue-100"
                        }`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-right">
                        {item.role !== "admin" ? (
                          <button
                            onClick={() => handleDeleteUser(item._id)}
                            className="text-slate-400 hover:text-red-600 p-2 rounded-lg border border-slate-100 hover:border-red-100 transition-colors cursor-pointer"
                            title="Decline Account Access"
                            id={`delete-user-${item._id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-300 italic uppercase">System Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-6">No users listed in standard schemas.</p>
          )}
        </div>

      </div>
    </div>
  );
}
