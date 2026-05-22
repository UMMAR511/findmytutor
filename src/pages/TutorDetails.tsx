import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { TutorProfile, Review } from "../types";
import { 
  Heart, Star, MapPin, Landmark, Clock, MessageSquare, 
  Send, Phone, Mail, Award, CheckCircle, Languages, Layout 
} from "lucide-react";

export default function TutorDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [tutor, setTutor] = useState<(TutorProfile & { reviews: Review[]; tutorEmail: string; tutorPhone: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Favorites state
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Inquiry form state
  const [inquirySubject, setInquirySubject] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [sendingInquiry, setSendingInquiry] = useState(false);

  // Review form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function fetchTutorDetails() {
      setLoading(true);
      try {
        const response = await api.get(`/tutors/${id}`);
        setTutor(response.data);

        // Check favorite status if student is logged in
        if (user?.role === "student") {
          const favsResponse = await api.get("/favorites");
          const exists = favsResponse.data.some((f: any) => f.tutorId === response.data.userId);
          setIsFavorite(exists);
        }
      } catch (err: any) {
        setError("Failed to retrieve tutor credentials.");
      } finally {
        setLoading(false);
      }
    }
    fetchTutorDetails();
  }, [id, user]);

  const handleToggleFavorite = async () => {
    if (!user) {
      setError("Please sign in to save favorite tutors.");
      return;
    }
    if (user.role !== "student") {
      setError("Only logged-in students can bookmark favorites.");
      return;
    }

    try {
      if (isFavorite) {
        await api.delete(`/favorites/${tutor?.userId}`);
        setIsFavorite(false);
      } else {
        await api.post("/favorites", { tutorId: tutor?.userId });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Favorite action failed", err);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setInquiryError("Please register/login as a student to consult tutors.");
      return;
    }
    if (user.role !== "student") {
      setInquiryError("Only logged-in students can submit counseling inquiries.");
      return;
    }

    setInquiryError(null);
    setInquirySuccess(null);
    setSendingInquiry(true);

    try {
      const response = await api.post("/inquiries", {
        tutorId: tutor?.userId,
        subject: inquirySubject || tutor?.subjects[0] || "General",
        message: inquiryMessage
      });
      setInquirySuccess(response.data.message);
      setInquiryMessage("");
    } catch (err: any) {
      setInquiryError(err.response?.data?.error || "Inquiry submission failed.");
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setReviewError("Please login as a student to write a rating evaluation.");
      return;
    }
    if (user.role !== "student") {
      setReviewError("Only students can file class evaluations.");
      return;
    }
    if (!newComment.trim()) {
      setReviewError("Validation failed: Assessment statement is blank.");
      return;
    }

    setReviewError(null);
    setReviewSuccess(null);
    setSubmittingReview(true);

    try {
      await api.post("/reviews", {
        tutorId: tutor?.userId,
        rating: Number(newRating),
        comment: newComment
      });

      setReviewSuccess("Your class review has been recorded successfully! Thanks.");
      setNewComment("");
      
      // Reload tutor details to display freshly posted review
      const res = await api.get(`/tutors/${id}`);
      setTutor(res.data);
    } catch (err: any) {
      setReviewError(err.response?.data?.error || "Failed to post review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center p-8">
        <div className="text-center font-bold text-slate-500 animate-pulse text-sm">Loading tutor bio...</div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4 text-center">
        <p className="text-red-650 font-bold mb-4">{error || "Tutor profile record not loaded."}</p>
        <Link to="/tutors" className="text-indigo-600 font-bold underline text-sm">Back to Explorer</Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* TOP PATHS AND BACK LINK */}
        <div className="mb-6 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Link to="/tutors" className="hover:text-indigo-600">← Back to Tutor directory</Link>
          <span>Chennai / {tutor.area}</span>
        </div>

        {/* PROFILE SPLASH CONTAINER */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
          <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start">
            
            {/* LEFT PROFILE HEAD */}
            <div className="flex flex-col items-center text-center w-full md:w-64 flex-shrink-0">
              <img
                src={tutor.profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop"}
                alt={tutor.tutorName}
                referrerPolicy="no-referrer"
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-slate-50 shadow-md mb-4"
              />
              
              <div className="flex items-center gap-1.5 bg-slate-100 py-1 px-3 border border-slate-200/50 rounded-full text-sm font-black text-slate-700">
                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                {tutor.rating ? tutor.rating : "NEW"}
                <span className="text-slate-400 font-normal">({tutor.reviewCount} Reviews)</span>
              </div>

              {/* Toggle Saved bookmarks */}
              {user?.role === "student" && (
                <button
                  onClick={handleToggleFavorite}
                  className={`mt-4 px-4 py-2 rounded-xl text-xs font-bold border transition duration-150 flex items-center justify-center gap-1.5 w-full cursor-pointer ${
                    isFavorite
                      ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                  id="favorite-toggle"
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? "fill-current text-red-600" : ""}`} />
                  {isFavorite ? "Saved in Favorites" : "Add to Favorites"}
                </button>
              )}
            </div>

            {/* RIGHT PROFILE CONTENT */}
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                      {tutor.tutorName}
                    </h1>
                    <span className={`inline-block px-2.2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide border ${
                      tutor.availabilityStatus === "available"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}>
                      {tutor.availabilityStatus}
                    </span>
                  </div>
                  <p className="text-indigo-600 font-bold text-sm sm:text-base mt-1.5 flex items-center gap-1">
                    <Award className="h-4 w-4" /> {tutor.qualification}
                  </p>
                </div>
                
                <div className="text-right bg-slate-50 p-4 border border-slate-250/30 rounded-2xl w-full sm:w-auto">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Fees</p>
                  <p className="text-lg font-black text-slate-950">₹{tutor.fees}<span className="text-xs text-slate-400 font-bold"> /mo</span></p>
                </div>
              </div>

              {/* BADGES METRICS */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100 text-xs text-slate-500 font-medium">
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Experience</span>
                  <strong className="text-slate-800 text-sm mt-0.5 block">{tutor.experience} Years</strong>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Teaching Area</span>
                  <strong className="text-slate-800 text-sm mt-0.5 block flex items-center gap-0.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {tutor.area}</strong>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Teaching Mode</span>
                  <strong className="text-slate-800 text-sm mt-0.5 block capitalize flex items-center gap-0.5"><Landmark className="h-3.5 w-3.5 text-slate-400" /> Mode: {tutor.teachingMode}</strong>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Availability</span>
                  <strong className="text-slate-800 text-sm mt-0.5 block flex items-center gap-0.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> {tutor.availability}</strong>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-2">Subject Coverage</h3>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.subjects.map((sub, idx) => (
                    <span key={idx} className="bg-indigo-50 text-indigo-700 py-1 px-3 border border-indigo-100 rounded-lg text-xs font-bold shadow-xs">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-2">Languages Offered</h3>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.languages.map((lang, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-600 py-1 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1">
                      <Languages className="h-3.5 w-3.5 text-slate-400" /> {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SPLIT LAYOUT BIO AND INQUIRY FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* MAIN ABOUT & REVIEWS COMPONENT */}
          <div className="lg:col-span-2 space-y-8">
            {/* BIO CARD */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-black text-slate-950 mb-4 pb-2 border-b border-slate-100">About My Classes</h2>
              <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                {tutor.about}
              </div>

              <div className="mt-6 p-4 bg-slate-50 border border-slate-150 rounded-2xl flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">TUTOR VERIFICATION STATUS</h4>
                  <p className="text-slate-500 text-xs mt-1">
                    FindMyTutor guarantees active background check verification on this account for CBSE, ICSE coaching eligibility certificates, academic transcripts and address parameters.
                  </p>
                </div>
              </div>
            </div>

            {/* REVIEWS CARD */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-black text-slate-950 mb-6 pb-2 border-b border-slate-100">Student Reviews & Endorsements ({tutor.reviews.length})</h2>
              
              <div className="space-y-6">
                {tutor.reviews && tutor.reviews.length > 0 ? (
                  tutor.reviews.map((rev) => (
                    <div key={rev._id} className="border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-800 text-sm">{rev.studentName}</span>
                        <div className="flex items-center text-xs text-yellow-500 gap-0.5">
                          {Array.from({ length: 5 }).map((_, rIdx) => (
                            <Star 
                              key={rIdx} 
                              className={`h-3 w-3 ${rIdx < rev.rating ? "fill-current" : "text-slate-200"}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed italic mt-1.5">
                        "{rev.comment}"
                      </p>
                      <span className="text-[10px] text-slate-400 block mt-2">
                        Posted on {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 font-medium">No reviews posted yet for this tutor. Be the first!</p>
                )}
              </div>

              {/* WRITE A REVIEW BLOCK */}
              {user?.role === "student" && (
                <div className="mt-8 pt-6 border-t border-slate-100">
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4">Post Class Rating</h3>
                  
                  {reviewSuccess && (
                    <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded text-xs font-semibold">
                      {reviewSuccess}
                    </div>
                  )}
                  {reviewError && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 rounded text-xs font-semibold">
                      {reviewError}
                    </div>
                  )}

                  <form onSubmit={handleReviewSubmit} className="space-y-4" id="post-review-form">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-500 uppercase">Numerical Score:</span>
                      <select
                        value={newRating}
                        onChange={(e) => setNewRating(Number(e.target.value))}
                        className="border border-slate-200 rounded-lg p-1.5 text-xs font-bold text-yellow-600 bg-slate-50"
                        id="review-rating-select"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                        <option value={3}>⭐⭐⭐ (3/5)</option>
                        <option value={2}>⭐⭐ (2/5)</option>
                        <option value={1}>⭐ (1/5)</option>
                      </select>
                    </div>

                    <div>
                      <textarea
                        rows={3}
                        required
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Explain your experience with this tutor's syllabus comprehension, pacing and board coaching stamina..."
                        className="w-full text-xs font-medium border border-slate-200 rounded-xl py-2 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                        id="review-comment-textarea"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs py-2 px-4 rounded-xl transition cursor-pointer"
                      id="review-submit-btn"
                    >
                      {submittingReview ? "Submitting Rating..." : "Publish Assessment"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR INQUIRY & INFO LOCK CARD */}
          <div className="space-y-6">
            
            {/* DIRECT INQUIRY MODULE */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-base font-black text-slate-900 mb-2 flex items-center gap-1.5">
                <MessageSquare className="h-5 w-5 text-indigo-600" /> Book Demo / Inquiry
              </h3>
              <p className="text-slate-500 text-xs mb-4">
                Send your class expectations directly to {tutor.tutorName}.
              </p>

              {inquirySuccess && (
                <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded text-xs font-semibold leading-relaxed">
                  {inquirySuccess}
                </div>
              )}
              {inquiryError && (
                <div className="mb-4 p-3 bg-red-50 text-red-650 rounded text-xs font-semibold leading-relaxed">
                  {inquiryError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-4" id="tutor-inquiry-form">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Subject Selection</label>
                  <select
                    value={inquirySubject}
                    onChange={(e) => setInquirySubject(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-200 rounded-lg py-2 px-2.5 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50"
                    id="inquiry-subject"
                  >
                    <option value="">Select subject option...</option>
                    {tutor.subjects.map((sub, idx) => (
                      <option key={idx} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Message & Schedule Goals</label>
                  <textarea
                    rows={4}
                    required
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Specify target curriculum (CBSE/ICSE), board preparation timelines, preferred weekly count, or request a free demo lesson details..."
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl py-2.5 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                    id="inquiry-message"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  id="inquiry-submit-btn"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingInquiry ? "Sending Request..." : "Consult This Tutor"}
                </button>
              </form>
            </div>

            {/* CONTACT DETAILS (LOCKED BEHIND SIGN-IN FOR SECURITY AND SPAM PREVENTION) */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-850">
              <h3 className="text-base font-extrabold text-indigo-255 text-indigo-200 mb-2">Direct Communications</h3>
              {user ? (
                <div className="space-y-4 mt-4 text-xs font-medium">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-100 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-indigo-300" />
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] block uppercase">Call or WhatsApp</p>
                      <a href={`tel:${tutor.tutorPhone}`} className="text-slate-200 font-bold hover:underline">{tutor.tutorPhone}</a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-100 flex items-center justify-center">
                      <Mail className="h-4 w-4 text-indigo-300" />
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] block uppercase">Email Address</p>
                      <a href={`mailto:${tutor.tutorEmail}`} className="text-slate-200 font-bold hover:underline">{tutor.tutorEmail}</a>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400/80 leading-relaxed border-t border-slate-800 pt-3">
                    Direct communications are authorized for genuine study consultation only. Respect timing parameters in scheduled calls.
                  </div>

                  {user?.role === "student" && (
                    <div className="pt-3 border-t border-slate-800">
                      <Link
                        to={`/student?tab=messages&userId=${tutor.userId}&name=${encodeURIComponent(tutor.tutorName)}`}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition text-xs text-white"
                        id="details-chat-tutor"
                      >
                        <MessageSquare className="h-4 w-4" /> Start Direct Chat
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3">
                  <p className="text-slate-300 text-xs leading-relaxed">
                    Tutor telephone, email channels, and verified map location values are protected under portfolio privacy policies.
                  </p>
                  <Link 
                    to="/login"
                    className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl inline-flex items-center justify-center text-xs transition-colors"
                    id="lock-sign-in"
                  >
                    Unlock Phone & Email
                  </Link>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
