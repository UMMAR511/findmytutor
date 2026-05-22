import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Inquiry, StudentRequirement, TutorProfile, Message, Conversation } from "../../types";
import { Link, useSearchParams } from "react-router-dom";
import { 
  BookOpen, PhoneCall, Mail, Clock, ShieldAlert, Heart, 
  Settings, Plus, Trash2, Send, MessageSquare, MapPin, 
  Landmark, Sparkles, MessageCircle, Star 
} from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Tab control
  const initialTab = searchParams.get("tab") || "requests";
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  // States
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [requirements, setRequirements] = useState<StudentRequirement[]>([]);
  const [loading, setLoading] = useState(true);

  // New Requirement Form state
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [budget, setBudget] = useState("");
  const [timing, setTiming] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Chennai");
  const [pincode, setPincode] = useState("");
  const [teachingMode, setTeachingMode] = useState<"online" | "home" | "both">("both");
  const [notes, setNotes] = useState("");
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [postingReq, setPostingReq] = useState(false);

  // Chat/Messages state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMsgText, setNewMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Sync state when tab changes or loads
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // General data loader
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load current student enquiries
      const inqRes = await api.get("/inquiries/student");
      setInquiries(inqRes.data);
    } catch (err) {
      console.error("Failed load inquiries status", err);
    }

    try {
      // Load student favorites
      const favRes = await api.get("/favorites");
      setFavorites(favRes.data);
    } catch (err) {
      console.error("Failed load favorites data", err);
    }

    try {
      // Load student's own tuition requirements
      const reqRes = await api.get("/student-requirements/mine");
      setRequirements(reqRes.data);
    } catch (err) {
      console.error("Failed load student tuition requirements", err);
    }

    try {
      // Load active conversations
      const convRes = await api.get("/api/messages/conversations");
      let activeConvs = convRes.data || [];

      // Check if starting chat with another user from details URL parameters
      const urlUserId = searchParams.get("userId");
      const urlUserName = searchParams.get("name");

      if (urlUserId && urlUserName) {
        const alreadyExists = activeConvs.some((c: Conversation) => c.otherUserId === urlUserId);
        if (!alreadyExists) {
          // pre-pend temp conversation
          const tempConv: Conversation = {
            otherUserId: urlUserId,
            otherUserName: urlUserName,
            otherUserRole: "tutor",
            lastMessage: {
              _id: "temp-msg-id",
              senderId: urlUserId,
              senderName: urlUserName,
              senderRole: "tutor",
              receiverId: user?._id || "",
              receiverName: user?.name || "",
              text: "Click here to start direct chat...",
              createdAt: new Date().toISOString()
            }
          };
          activeConvs = [tempConv, ...activeConvs];
        }
        setSelectedUserId(urlUserId);
        setSelectedUserName(urlUserName);
        // Automatically set active tab to message
        setActiveTab("messages");
      }

      setConversations(activeConvs);
    } catch (err) {
      console.error("Failed load conversations", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // Load chat history helper
  useEffect(() => {
    if (!selectedUserId) return;

    let timer: any;
    async function loadHistory() {
      try {
        const response = await api.get(`/api/messages/history/${selectedUserId}`);
        setChatMessages(response.data);
      } catch (err) {
        console.error("Failed to load conversation history.", err);
      }
    }

    loadHistory();
    // Poll chat history every 4 seconds for real-time feel
    timer = setInterval(loadHistory, 4000);

    return () => clearInterval(timer);
  }, [selectedUserId]);

  const handleAddNewRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setPostingReq(true);

    try {
      const response = await api.post("/student-requirements", {
        subject,
        grade,
        budget,
        timing,
        area,
        city,
        pincode,
        teachingMode,
        notes
      });

      setFormSuccess(response.data.message || "Tuition post published successfully!");
      // Reset form
      setSubject("");
      setGrade("");
      setBudget("");
      setTiming("");
      setArea("");
      setCity("Chennai");
      setPincode("");
      setTeachingMode("both");
      setNotes("");

      // Reload lists
      const reqRes = await api.get("/student-requirements/mine");
      setRequirements(reqRes.data);
    } catch (err: any) {
      setFormError(err.response?.data?.error || "Error publishing tuition post.");
    } finally {
      setPostingReq(false);
    }
  };

  const handleDeleteRequirement = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this requirements post?")) return;
    try {
      await api.delete(`/student-requirements/${id}`);
      setRequirements(requirements.filter(r => r._id !== id));
    } catch (err: any) {
      alert("Delete action failed.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !newMsgText.trim()) return;
    setSendingMsg(true);

    try {
      const response = await api.post("/api/messages", {
        receiverId: selectedUserId,
        text: newMsgText.trim()
      });

      // append locally
      setChatMessages([...chatMessages, response.data]);
      setNewMsgText("");

      // reload conversations list
      const convRes = await api.get("/api/messages/conversations");
      setConversations(convRes.data || []);
    } catch (err) {
      console.error("Failed to route message", err);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleRemoveFavorite = async (tutorUserId: string) => {
    try {
      await api.delete(`/favorites/${tutorUserId}`);
      setFavorites(favorites.filter(fav => fav.tutorId !== tutorUserId));
    } catch (err) {
      console.error("Failed remove favorite", err);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* DASHBOARD HERO BRAND */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 py-1 px-3.5 rounded-full">Student Discover Hub</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Welcome Back, {user?.name}</h1>
            <p className="text-slate-500 text-xs mt-1">
              Select any tab below to submit queries, browse bookmarks, list tuition needs, and chat with local tutors.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link 
              to="/tutors" 
              className="bg-indigo-600 hover:bg-indigo-700 text-white transition rounded-xl px-5 py-3 text-xs font-bold flex items-center gap-1.5 shadow-sm"
              id="dash-search-tutors"
            >
              Discover Tutors
            </Link>
          </div>
        </div>

        {/* HORIZONTAL TAB SELECTOR */}
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 mb-8 no-scrollbar">
          <button
            onClick={() => setActiveTab("requests")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "requests" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            My Requests ({inquiries.length})
          </button>
          
          <button
            onClick={() => setActiveTab("requirements")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "requirements" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            Tuition Requirements ({requirements.length})
          </button>

          <button
            onClick={() => setActiveTab("favorites")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "favorites" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            Favorite Tutors ({favorites.length})
          </button>

          <button
            onClick={() => setActiveTab("messages")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "messages" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            <MessageCircle className="h-4 w-4" /> Message Chat
          </button>
        </div>

        {/* TAB PANELS ACTIVE RENDER */}

        {/* 1. SENT REQUESTS */}
        {activeTab === "requests" && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600" /> sent counseling inquiries ({inquiries.length})
            </h2>

            {loading ? (
              <div className="text-center font-bold text-slate-400 py-12 text-xs">Loading inquiries...</div>
            ) : inquiries.length > 0 ? (
              <div className="space-y-6">
                {inquiries.map((inq) => (
                  <div 
                    key={inq._id} 
                    className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group hover:border-slate-300 transition-colors"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link to={`/tutors/${inq.tutorId}`} className="font-extrabold text-slate-850 hover:text-indigo-600 text-base underline">
                          {inq.tutorName}
                        </Link>
                        <span className="text-xs bg-white border border-slate-200/85 px-2.5 py-0.5 rounded-lg text-slate-500 font-semibold uppercase tracking-wide">
                          {inq.subject}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{inq.message}"
                      </p>

                      <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 pt-1">
                        <Clock className="h-3.5 w-3.5" /> Sent on {new Date(inq.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-start md:items-end gap-2.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Inquiry Status</span>
                      
                      <span className={`inline-block px-3 py-1 rounded-xl text-xs font-bold border capitalize ${
                        inq.status === "accepted"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : inq.status === "rejected"
                          ? "bg-red-50 text-red-750 border-red-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {inq.status}
                      </span>

                      {/* Contact card shown if accepted */}
                      {inq.status === "accepted" && (
                        <div className="bg-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-2xl max-w-xs text-xs text-left mt-2 shadow-xs">
                          <p className="font-bold text-emerald-800 uppercase text-[9px] mb-1.5 tracking-wider">Tutor approved enrollment</p>
                          <p className="flex items-center gap-1.5 font-semibold text-slate-700 mt-1"><PhoneCall className="h-3.5 w-3.5 text-slate-500" /> {inq.studentPhone}</p>
                          <p className="flex items-center gap-1.5 font-semibold text-slate-700 mt-0.5 break-all"><Mail className="h-3.5 w-3.5 text-slate-500" /> {inq.studentEmail}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
                <ShieldAlert className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-semibold mb-4">No counseling inquiries sent yet.</p>
                <Link to="/tutors" className="bg-indigo-600 hover:bg-slate-900 text-white font-bold text-xs py-2 px-4 rounded-xl transition">
                  Browse Verified Tutors
                </Link>
              </div>
            )}
          </div>
        )}

        {/* 2. TUITION REQUIREMENTS */}
        {activeTab === "requirements" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* POST NEW REQUIREMENT FORM */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm h-fit">
              <h3 className="text-base font-black text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-indigo-600" /> Publish Tuition requirement
              </h3>

              {formSuccess && (
                <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600 rounded text-xs font-semibold">
                  {formSuccess}
                </div>
              )}
              {formError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 border-l-4 border-red-600 rounded text-xs font-semibold">
                  {formError}
                </div>
              )}

              <form onSubmit={handleAddNewRequirement} className="space-y-4" id="add-req-form">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 shadow-2xs">Subject Needed *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Physics, Hindi Grammar"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                    id="req-subject"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Grade or Class *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., CBSE Class 12, Engineering"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                    id="req-grade"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Max Budget (₹/mo) *</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 2000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                      id="req-budget"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Pincode *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 600045"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                      id="req-pincode"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Preferred Timings *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mon-Fri 5 PM - 7 PM"
                    value={timing}
                    onChange={(e) => setTiming(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                    id="req-timing"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Area / Landmark *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tambaram"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                      id="req-area"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mode *</label>
                    <select
                      value={teachingMode}
                      onChange={(e) => setTeachingMode(e.target.value as any)}
                      className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                      id="req-mode"
                    >
                      <option value="both">Both</option>
                      <option value="online">Online</option>
                      <option value="home">Home Visits</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Class Description / Special Goals</label>
                  <textarea
                    rows={2}
                    placeholder="Specify study goals, difficulty level, or exam patterns..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                    id="req-notes"
                  />
                </div>

                <button
                  type="submit"
                  disabled={postingReq}
                  className="w-full bg-indigo-600 hover:bg-slate-900 text-white font-bold py-2.5 px-4 rounded-xl transition text-xs shadow-xs"
                  id="add-req-submit"
                >
                  {postingReq ? "Publishing requirements..." : "Publish Post"}
                </button>
              </form>
            </div>

            {/* LIST OF TUITION REQUIREMENTS */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-base font-black text-slate-900 mb-4 pb-1 border-b border-slate-100 flex items-center gap-1.5">
                <BookOpen className="h-4.5 w-4.5 text-indigo-600" /> Active requirement posts ({requirements.length})
              </h2>

              {requirements.length > 0 ? (
                requirements.map((req) => (
                  <div key={req._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-350 transition relative">
                    <button
                      onClick={() => handleDeleteRequirement(req._id)}
                      className="absolute top-4 right-4 text-slate-300 hover:text-red-650 p-1 rounded-lg transition"
                      title="Delist Requirement"
                      id={`delete-req-${req._id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h4 className="font-extrabold text-slate-900 text-base">{req.subject}</h4>
                        <span className="text-[10px] bg-indigo-55 text-indigo-700 bg-indigo-50 py-0.5 px-2 rounded-full font-bold uppercase tracking-wide">
                          {req.grade}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-slate-500 font-medium">
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px] tracking-wider">Max Budget</span>
                          <strong className="text-slate-800">₹{req.budget}/mo</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px] tracking-wider">Preferred Mode</span>
                          <strong className="text-slate-800 capitalize">{req.teachingMode}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px] tracking-wider">Geography</span>
                          <strong className="text-slate-800">{req.area}, {req.city}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px] tracking-wider">Pincode</span>
                          <strong className="text-slate-800">{req.pincode}</strong>
                        </div>
                      </div>

                      {req.notes && (
                        <p className="text-xs text-slate-650 bg-slate-50 p-3 rounded-xl border border-slate-150 border-dashed italic">
                          "{req.notes}"
                        </p>
                      )}

                      <div className="flex justify-between items-center text-[10px] text-slate-400/90 pt-1">
                        <span>Timing Priority: <strong>{req.timing}</strong></span>
                        <span>Published on {new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                  <ShieldAlert className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 font-semibold">You have not listed any requirements yet. Use the sidebar form to post!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. FAVORITES */}
        {activeTab === "favorites" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-550 fill-current text-red-500" /> Bookmarked tutors ({favorites.length})
            </h2>

            {favorites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {favorites.map((fav) => (
                  <div key={fav._id} className="p-5 border border-slate-200 hover:border-slate-300 rounded-2xl flex gap-4 bg-slate-50/50 justify-between relative group">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-slate-100 border border-slate-200">
                        <img 
                          src={fav.profile?.profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format"} 
                          alt="" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <Link to={`/tutors/${fav.profile?._id}`} className="font-extrabold text-slate-800 hover:text-indigo-600 block text-sm underline">
                          {fav.profile?.tutorName || "Tutor Bio Profile"}
                        </Link>
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-1">{fav.profile?.qualification}</p>
                        
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[9px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded uppercase">₹{fav.profile?.fees}/mo</span>
                          <span className="text-[10px] text-yellow-600 flex items-center font-extrabold gap-0.5">
                            <Star className="h-3 w-3 fill-current" /> {fav.profile?.rating || "New"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <button
                        onClick={() => handleRemoveFavorite(fav.tutorId)}
                        className="text-slate-400 hover:text-red-500 text-xs font-semibold cursor-pointer"
                        id={`remove-fav-${fav.tutorId}`}
                      >
                        Remove
                      </button>

                      <Link
                        to={`/student?tab=messages&userId=${fav.tutorId}&name=${encodeURIComponent(fav.profile?.tutorName || "Tutor")}`}
                        className="text-xs bg-indigo-600 text-white font-black py-1 px-3.5 rounded-lg hover:bg-slate-900 transition mt-4"
                      >
                        Chat
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl p-6">
                <Heart className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-semibold mb-3">You don't have any bookmarked tutors cataloged yet.</p>
                <Link to="/tutors" className="text-indigo-600 underline text-xs font-bold">Discover local profiles now</Link>
              </div>
            )}
          </div>
        )}

        {/* 4. MESSAGES / DIRECT CHAT SYSTEM */}
        {activeTab === "messages" && (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm min-h-[500px] flex flex-col md:flex-row">
            
            {/* CONVERSATION STREAM SIDE PANEL */}
            <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-250/70 bg-slate-50 flex flex-col">
              <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 matches-label">
                  <MessageSquare className="h-4 w-4 text-indigo-600" /> Chats Overview
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[160px] md:max-h-none">
                {conversations.length > 0 ? (
                  conversations.map((conv) => {
                    const isSelected = selectedUserId === conv.otherUserId;
                    return (
                      <button
                        key={conv.otherUserId}
                        onClick={() => {
                          setSelectedUserId(conv.otherUserId);
                          setSelectedUserName(conv.otherUserName);
                        }}
                        className={`w-full text-left p-4 border-b border-indigo-10/5 gap-3 items-start flex cursor-pointer transition ${
                          isSelected ? "bg-indigo-500/5 bg-indigo-50 border-l-4 border-indigo-600" : "hover:bg-slate-100"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {conv.otherUserName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-extrabold text-xs text-slate-800 truncate">{conv.otherUserName}</p>
                          <p className="text-[10px] text-slate-400 block uppercase font-bold text-slate-500">{conv.otherUserRole}</p>
                          <p className="text-slate-500 text-xs truncate mt-1 italic">
                            {conv.lastMessage?.text || "Click to open details..."}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs font-semibold py-12">No chat threads found.</div>
                )}
              </div>
            </div>

            {/* MESSAGE CONTAINER CHATBOX PANEL */}
            <div className="flex-1 flex flex-col bg-white">
              {selectedUserId ? (
                <>
                  {/* Chat Box Header info */}
                  <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/40">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
                        {selectedUserName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-900 leading-tight">{selectedUserName}</h4>
                        <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider block mt-0.5">• Online Direct Chat</span>
                      </div>
                    </div>
                  </div>

                  {/* Chat Box Conversation content scroll */}
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[350px] min-h-[250px] bg-slate-50/20">
                    {chatMessages.length > 0 ? (
                      chatMessages.map((msg) => {
                        const isSentByMe = msg.senderId === user?._id;
                        return (
                          <div 
                            key={msg._id} 
                            className={`flex ${isSentByMe ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-[75%] rounded-2xl p-3.5 text-xs shadow-xs ${
                              isSentByMe 
                                ? "bg-indigo-600 text-white rounded-br-none" 
                                : "bg-white text-slate-800 border-slate-200 border rounded-bl-none"
                            }`}>
                              <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                              <span className={`text-[9px] mt-1.5 block text-right font-medium ${
                                isSentByMe ? "text-indigo-200" : "text-slate-400"
                              }`}>
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center font-bold text-slate-300 py-16 text-xs animate-pulse">Send a greetings message to start chat!</div>
                    )}
                  </div>

                  {/* Chat Box Input field bottom */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your question or request..."
                      value={newMsgText}
                      onChange={(e) => setNewMsgText(e.target.value)}
                      className="flex-1 text-xs font-semibold py-2 px-3 border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:border-indigo-500"
                      id="chat-input-text"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || !newMsgText.trim()}
                      className="bg-indigo-600 hover:bg-slate-900 disabled:opacity-45 text-white p-2 px-4 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1 flex-shrink-0"
                      id="chat-submit-btn"
                    >
                      <Send className="h-3.5 w-3.5" /> Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50/20 text-center py-24">
                  <MessageSquare className="h-10 w-10 text-slate-300 mb-2" />
                  <p className="text-xs text-slate-500 font-bold">Select a conversation room on the sidebar or start direct chat from any certified tutor details page.</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
