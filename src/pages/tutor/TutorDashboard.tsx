import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Inquiry, Review, TutorProfile, StudentRequirement, Message, Conversation } from "../../types";
import { Link, useSearchParams } from "react-router-dom";
import { 
  Check, X, MessageSquare, Star, Settings, UserCheck, 
  MapPin, Clock, Calendar, ShieldCheck, Mail, Phone, 
  Landmark, Filter, RefreshCcw, Search, Send, MessageCircle, ShieldAlert
} from "lucide-react";

export default function TutorDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected subtab
  const [activeTab, setActiveTab] = useState<string>("find-students");

  // Core Data sets
  const [profile, setProfile] = useState<TutorProfile | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [studentPosts, setStudentPosts] = useState<StudentRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Search local requirements state
  const [subKeyword, setSubKeyword] = useState("");
  const [areaKeyword, setAreaKeyword] = useState("");
  const [cityParam, setCityParam] = useState("Chennai");
  const [pinParam, setPinParam] = useState("");
  const [modeParam, setModeParam] = useState("all");
  const [searchingPosts, setSearchingPosts] = useState(false);

  // Dedicated Chat state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMsgText, setNewMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  async function loadCoreData() {
    setLoading(true);
    try {
      // Load current tutor bio
      const profRes = await api.get("/tutors/my-profile/view");
      setProfile(profRes.data);
    } catch (err) {
      setProfile(null);
    }

    try {
      // Fetch inquiries received from students
      const inqRes = await api.get("/inquiries/tutor");
      setInquiries(inqRes.data);
    } catch (err) {
      console.error("Failed to load inquiries list", err);
    }

    try {
      // Fetch reviews lists
      if (user) {
        const revRes = await api.get(`/reviews/${user._id}`);
        setReviews(revRes.data);
      }
    } catch (err) {
      console.error("Failed load reviews logs", err);
    }

    try {
      // Fetch active chats
      const convRes = await api.get("/api/messages/conversations");
      setConversations(convRes.data || []);
    } catch (err) {
      console.error("Failed load chats lists", err);
    }

    // Load initial student recruitment posts
    await queryStudentPosts();
    setLoading(false);
  }

  const queryStudentPosts = async () => {
    setSearchingPosts(true);
    try {
      const q = new URLSearchParams();
      if (subKeyword) q.set("subject", subKeyword);
      if (areaKeyword) q.set("area", areaKeyword);
      if (cityParam) q.set("city", cityParam);
      if (pinParam) q.set("pincode", pinParam);
      if (modeParam && modeParam !== "all") q.set("teachingMode", modeParam);

      const response = await api.get(`/student-requirements/search?${q.toString()}`);
      setStudentPosts(response.data || []);
    } catch (err) {
      console.error("Failed to get student posts", err);
    } finally {
      setSearchingPosts(false);
    }
  };

  useEffect(() => {
    loadCoreData();
  }, [user]);

  // Load active chat history helper
  useEffect(() => {
    if (!selectedUserId) return;
    
    let timer: any;
    async function loadChatLog() {
      try {
        const response = await api.get(`/api/messages/history/${selectedUserId}`);
        setChatMessages(response.data);
      } catch (err) {
        console.error("Failed loading chat history.", err);
      }
    }

    loadChatLog();
    // Poll chat history every 4 seconds for immediate feel
    timer = setInterval(loadChatLog, 4000);

    return () => clearInterval(timer);
  }, [selectedUserId]);

  const handleInquiryStatus = async (inquiryId: string, status: "accepted" | "rejected") => {
    setActionMessage(null);
    try {
      const response = await api.put(`/inquiries/${inquiryId}/status`, { status });
      setActionMessage(response.data.message);
      
      // Update locally
      setInquiries(inquiries.map(i => i._id === inquiryId ? { ...i, status } : i));
    } catch (err: any) {
      setActionMessage(err.response?.data?.error || "Status update failed.");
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

      // reload conversations summary
      const convRes = await api.get("/api/messages/conversations");
      setConversations(convRes.data || []);
    } catch (err) {
      console.error("Error dispatching chat text", err);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleOpenDirectChat = (studentId: string, studentName: string) => {
    setSelectedUserId(studentId);
    setSelectedUserName(studentName);
    setActiveTab("messages");
  };

  const handleResetSearch = async () => {
    setSubKeyword("");
    setAreaKeyword("");
    setCityParam("Chennai");
    setPinParam("");
    setModeParam("all");
    
    setSearchingPosts(true);
    try {
      const response = await api.get("/student-requirements/search");
      setStudentPosts(response.data || []);
    } catch (err) {
      console.error("Error resetting query", err);
    } finally {
      setSearchingPosts(false);
    }
  };

  const handleFindSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    queryStudentPosts();
  };

  const pendingCount = inquiries.filter(i => i.status === "pending").length;
  const acceptedCount = inquiries.filter(i => i.status === "accepted").length;

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* UPPER PANEL HEADER CARD */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex gap-4 items-center">
            <div className="w-14 h-14 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-bold text-xl flex-shrink-0">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 py-1 px-3.5 rounded-full font-bold uppercase tracking-wide">Verified Tutor Hub</span>
              <h1 className="text-2xl font-black text-slate-900 mt-1">Hello, Prof. {user?.name}</h1>
              <p className="text-slate-500 text-xs mt-0.5">Discovered matching nearby tuition requests, manage student demo inquiries, and chat in dashboard.</p>
            </div>
          </div>

          <div className="flex gap-2.5">
            <Link 
              to="/tutor/profile"
              className="bg-indigo-600 hover:bg-indigo-700 transition rounded-xl px-4 py-2.5 text-xs text-white font-bold flex items-center gap-1.5 shadow-xs"
              id="tutor-edit-profile-btn"
            >
              <Settings className="h-4 w-4" /> Edit Profile Credentials
            </Link>
          </div>
        </div>

        {/* ANALYTICS HIGHLIGHTS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 border border-slate-200 shadow-xs rounded-2xl text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Inquiries Received</p>
            <p className="text-2xl font-black text-slate-800 mt-1">{inquiries.length}</p>
          </div>
          <div className="bg-white p-5 border border-slate-200 shadow-xs rounded-2xl text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold font-bold">Pending Actions</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
          </div>
          <div className="bg-white p-5 border border-slate-200 shadow-xs rounded-2xl text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Approved Classes</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{acceptedCount}</p>
          </div>
          <div className="bg-white p-5 border border-slate-200 shadow-xs rounded-2xl text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Tutor Review Score</p>
            <p className="text-2xl font-black text-slate-800 mt-1 flex items-center justify-center gap-1">
              <Star className="h-4.5 w-4.5 fill-current text-yellow-500" /> {profile?.rating || "0.0"}
            </p>
          </div>
        </div>

        {/* STATUS BAR MESSAGE CONTAINER */}
        {actionMessage && (
          <div className="mb-6 p-4 bg-indigo-50 text-indigo-805 border-l-4 border-indigo-600 rounded text-xs font-semibold shadow-xs">
            {actionMessage}
          </div>
        )}

        {/* PROFILE CRITICAL ALERT IF MISSING */}
        {!profile && !loading && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200/80 p-5 md:p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h4 className="font-extrabold text-amber-800 text-sm uppercase">Please finalize your Tutor Profile!</h4>
              <p className="text-slate-600 text-xs mt-1">Students cannot find or contact you in searching listings directories until your public credentials layout is filled.</p>
            </div>
            <Link 
              to="/tutor/profile"
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-sm flex-shrink-0"
            >
              Create Bio Profile
            </Link>
          </div>
        )}

        {/* HORIZONTAL DASHBOARD TABS */}
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 mb-8 no-scrollbar">
          <button
            onClick={() => setActiveTab("find-students")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "find-students" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            Find Nearby Students ({studentPosts.length})
          </button>

          <button
            onClick={() => setActiveTab("inquiries")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "inquiries" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            Book Recruitment Inquiries ({inquiries.length})
          </button>

          <button
            onClick={() => setActiveTab("messages")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "messages" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            <MessageCircle className="h-4 w-4" /> Live Chat Box
          </button>

          <button
            onClick={() => setActiveTab("reviews")}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === "reviews" 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-slate-450 hover:text-slate-800"
            }`}
          >
            Profile Endorsements ({reviews.length})
          </button>
        </div>

        {/* TAB RENDERING BLOCKS */}

        {/* TAB 1: FIND STUDENTS TUITION REQUIREMENT LISTINGS */}
        {activeTab === "find-students" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* FIND STUDENTS SIDE FILTER */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit">
              <div className="flex justify-between items-center mb-5">
                <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <Filter className="h-4 w-4 text-indigo-600" /> Criteria Filters
                </h4>
                <button
                  onClick={handleResetSearch}
                  className="text-slate-400 hover:text-indigo-600 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCcw className="h-3 w-3" /> Reset
                </button>
              </div>

              <form onSubmit={handleFindSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Subject / Grade</label>
                  <input
                    type="text"
                    placeholder="e.g. Maths, Physics, Class 10"
                    value={subKeyword}
                    onChange={(e) => setSubKeyword(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-705 bg-slate-50 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Area Landmark</label>
                  <input
                    type="text"
                    placeholder="e.g. Tambaram, Anna Nagar"
                    value={areaKeyword}
                    onChange={(e) => setAreaKeyword(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-705 bg-slate-50 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">City</label>
                  <select
                    value={cityParam}
                    onChange={(e) => setCityParam(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 bg-slate-50 rounded-lg py-2 px-2.5 text-slate-750 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Pincode</label>
                  <input
                    type="text"
                    placeholder="e.g. 600045"
                    value={pinParam}
                    onChange={(e) => setPinParam(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-705 bg-slate-50 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Tuition Type</label>
                  <select
                    value={modeParam}
                    onChange={(e) => setModeParam(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 bg-slate-50 rounded-lg py-2 px-2.5 text-slate-755 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">Any Mode</option>
                    <option value="online">Online Tuition</option>
                    <option value="home">Home Visit Visits</option>
                    <option value="both">Both</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl transition text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Search className="h-4 w-4" /> Filter Student Posts
                </button>
              </form>
            </div>

            {/* GRIDS OF STUDENT POSTS */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2">Discover student assignments in Chennai</h3>
              {searchingPosts ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center font-bold text-slate-400 animate-pulse text-xs">Reloading matches...</div>
              ) : studentPosts.length > 0 ? (
                studentPosts.map((post) => (
                  <div key={post._id} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between md:flex-row gap-5 items-start md:items-center relative group hover:border-slate-350 transition">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="font-black text-slate-900 text-base">{post.subject}</h4>
                        <span className="text-[10px] bg-slate-100 border border-slate-200 py-0.5 px-2.5 rounded text-slate-500 font-bold uppercase">
                          {post.grade}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-500 font-medium">
                        <span className="flex items-center gap-1 text-slate-650 font-bold text-slate-700">
                          Budget: ₹{post.budget}/mo
                        </span>
                        <span>Mode: <strong className="capitalize text-slate-700">{post.teachingMode}</strong></span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="h-3 w-3 text-slate-400" /> {post.area}, {post.city}
                        </span>
                        <span>Pincode: <strong>{post.pincode}</strong></span>
                      </div>

                      {post.notes && (
                        <p className="text-xs text-slate-650 bg-slate-50/70 p-3 rounded-xl border border-slate-150 border-dashed max-w-2xl text-slate-600 font-medium">
                          "{post.notes}"
                        </p>
                      )}

                      <div className="text-[10px] text-slate-400 font-medium flex gap-4 pt-1">
                        <span>Timing Needed: <strong>{post.timing}</strong></span>
                        <span>Published by {post.studentName}</span>
                      </div>
                    </div>

                    <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-start md:items-end gap-2.5 self-stretch sm:self-auto justify-between">
                      <button
                        onClick={() => handleOpenDirectChat(post.studentId, post.studentName)}
                        className="bg-indigo-6 w-full md:w-auto bg-indigo-600 hover:bg-slate-900 text-white font-black py-2.5 px-5 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                        id={`chat-student-${post._id}`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Direct Chat
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center py-16">
                  <ShieldAlert className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-medium">No tuition requirement posts matches those exact constraints currently.</p>
                  <button onClick={handleResetSearch} className="mt-4 text-xs font-bold text-indigo-600 underline">Reload all posts</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: RECEIVED BOOK INQUIRIES WITH DECELE ACTION */}
        {activeTab === "inquiries" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 animate-fade">
              <MessageSquare className="h-5 w-5 text-indigo-650 text-indigo-600" /> Recruitment demo inquiries ({inquiries.length})
            </h2>

            {inquiries.length > 0 ? (
              <div className="space-y-6">
                {inquiries.map((inq) => (
                  <div 
                    key={inq._id} 
                    className="p-5 bg-slate-50 border border-slate-250/60 rounded-2xl flex flex-col justify-between gap-4 relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">{inq.studentName}</h3>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">Seeking {inq.subject} coaching</span>
                      </div>
                      
                      <span className={`inline-block px-2.2 py-0.5 rounded text-[10px] font-bold border capitalize leading-none ${
                        inq.status === "accepted"
                          ? "bg-emerald-50 text-emerald-750 border-emerald-200"
                          : inq.status === "rejected"
                          ? "bg-red-50 text-red-750 border-red-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {inq.status}
                      </span>
                    </div>

                    <p className="text-slate-650 text-xs leading-relaxed whitespace-pre-line bg-white p-3.5 border border-slate-150 rounded-xl font-medium">
                      "{inq.message}"
                    </p>

                    {/* Show student details directly if status was accepted */}
                    {inq.status === "accepted" ? (
                      <div className="bg-emerald-50 p-3.5 border border-emerald-200 rounded-xl text-left text-xs font-semibold space-y-1">
                        <p className="font-extrabold text-emerald-800 uppercase tracking-widest text-[9px] mb-1.5 leading-none">Inquiry Approved: Contact Information Unlocked</p>
                        <p className="flex items-center gap-1.5 text-slate-700"><Phone className="h-3.5 w-3.5 text-slate-400" /> <strong>{inq.studentPhone}</strong></p>
                        <p className="flex items-center gap-1.5 text-slate-700 break-all"><Mail className="h-3.5 w-3.5 text-slate-400" /> <strong>{inq.studentEmail}</strong></p>
                      </div>
                    ) : inq.status === "pending" ? (
                      <div className="flex gap-2.5 justify-end">
                        <button
                          onClick={() => handleInquiryStatus(inq._id, "rejected")}
                          className="bg-white hover:bg-red-50 hover:text-red-700 text-slate-550 font-bold text-xs py-2 px-3.5 border border-slate-205 rounded-lg transition flex items-center gap-1 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" /> Decline
                        </button>
                        
                        <button
                          onClick={() => handleInquiryStatus(inq._id, "accepted")}
                          className="bg-emerald-600 hover:bg-emerald-750 text-white font-bold text-xs py-2 px-3.5 rounded-lg transition flex items-center gap-1 cursor-pointer shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve Inquiry
                        </button>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-450 italic font-semibold text-right">Inquiry declined.</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">No inquiries received yet. We will notify you when students contact you.</div>
            )}
          </div>
        )}

        {/* TAB 3: DEDICATED LIVE CHATBOX FOR TUTOR */}
        {activeTab === "messages" && (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm min-h-[500px] flex flex-col md:flex-row">
            
            {/* LEFT CHATS OVERVIEW SIDEBAR */}
            <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-250/70 bg-slate-50 flex flex-col">
              <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="font-extrabold text-slate-850 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-indigo-650 text-indigo-600" /> Active Student Chats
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
                          isSelected ? "bg-indigo-50 border-l-4 border-indigo-600" : "hover:bg-slate-100"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-750 flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {conv.otherUserName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-extrabold text-xs text-slate-800 truncate">{conv.otherUserName}</p>
                          <p className="text-[10px] text-slate-400 block uppercase font-bold text-slate-500">{conv.otherUserRole}</p>
                          <p className="text-slate-550 text-xs truncate mt-1 italic">
                            {conv.lastMessage?.text || "Click to open details..."}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs py-12">No chat threads found.</div>
                )}
              </div>
            </div>

            {/* CHAT BOX ACTIVE PANEL */}
            <div className="flex-1 flex flex-col bg-white">
              {selectedUserId ? (
                <>
                  {/* Active Header */}
                  <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/40">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                        {selectedUserName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-900 leading-tight">{selectedUserName}</h4>
                        <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider block mt-0.5">• Online Direct Chat</span>
                      </div>
                    </div>
                  </div>

                  {/* Active Chat History messages */}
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
                                : "bg-white text-slate-850 border-slate-200 border rounded-bl-none"
                            }`}>
                              <p className="leading-relaxed whitespace-pre-line font-medium">{msg.text}</p>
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
                      <div className="text-center font-bold text-slate-350 py-16 text-xs animate-pulse">Send a greetings message to start chat!</div>
                    )}
                  </div>

                  {/* Active Input form fields */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your response to the student..."
                      value={newMsgText}
                      onChange={(e) => setNewMsgText(e.target.value)}
                      className="flex-1 text-xs font-semibold py-2 px-3 border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || !newMsgText.trim()}
                      className="bg-indigo-600 hover:bg-slate-900 disabled:opacity-45 text-white p-2 px-4 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 flex-shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" /> Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50/20 text-center py-24">
                  <MessageSquare className="h-10 w-10 text-slate-300 mb-2" />
                  <p className="text-xs text-slate-505 text-slate-450 font-semibold">Select an active student room thread on the left pane, or click "Direct Chat" on any student requirement post above.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: REVIEWS FEEDBACK LISTS */}
        {activeTab === "reviews" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm max-w-2xl">
            <h2 className="text-base font-black text-slate-900 mb-6 flex items-center gap-1.5">
              <Star className="h-5 w-5 text-yellow-500 fill-current" /> Class scores and feedback reviews ({reviews.length})
            </h2>

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150/70">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-700 text-xs">{rev.studentName}</span>
                      <span className="text-xs font-bold text-yellow-605 text-yellow-600 flex items-center gap-0.5">
                        <Star className="h-3.5 w-3.5 fill-current" /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs leading-relaxed italic mt-1.5">
                      "{rev.comment}"
                    </p>
                    <span className="text-[9px] text-slate-400 block mt-2">Evaluation logged on {new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 font-medium py-4 text-center">No scores or reviews submitted by students yet.</p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
