import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../services/api";
import { TutorProfile } from "../types";
import { useAuth } from "../context/AuthContext";
import { Search, MapPin, Star, Sparkles, Filter, RefreshCcw, Landmark, Clock, ChevronRight, ShieldAlert } from "lucide-react";

export default function Tutors() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter input states
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [area, setArea] = useState(searchParams.get("area") || "");
  const [city, setCity] = useState(searchParams.get("city") || "Chennai");
  const [pincode, setPincode] = useState(searchParams.get("pincode") || "");
  const [teachingMode, setTeachingMode] = useState(searchParams.get("teachingMode") || "all");
  const [maxFees, setMaxFees] = useState(searchParams.get("maxFees") || "");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params: any = {};
    if (subject) params.subject = subject;
    if (area) params.area = area;
    if (city) params.city = city;
    if (pincode) params.pincode = pincode;
    if (teachingMode && teachingMode !== "all") params.teachingMode = teachingMode;
    if (maxFees) params.maxFees = maxFees;

    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSubject("");
    setArea("");
    setCity("Chennai");
    setPincode("");
    setTeachingMode("all");
    setMaxFees("");
    setSearchParams({});
  };

  useEffect(() => {
    async function loadTutors() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (searchParams.get("subject")) queryParams.set("subject", searchParams.get("subject")!);
        if (searchParams.get("area")) queryParams.set("area", searchParams.get("area")!);
        if (searchParams.get("city")) queryParams.set("city", searchParams.get("city")!);
        if (searchParams.get("pincode")) queryParams.set("pincode", searchParams.get("pincode")!);
        if (searchParams.get("teachingMode")) queryParams.set("teachingMode", searchParams.get("teachingMode")!);
        if (searchParams.get("maxFees")) queryParams.set("maxFees", searchParams.get("maxFees")!);

        const response = await api.get(`/tutors?${queryParams.toString()}`);
        setTutors(response.data);
      } catch (err) {
        console.error("Failed to query tutors", err);
      } finally {
        setLoading(false);
      }
    }
    loadTutors();
  }, [searchParams]);

  if (user?.role === "tutor") {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="bg-white p-8 max-w-md border border-slate-200 rounded-3xl text-center shadow-xs">
          <ShieldAlert className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
          <h2 className="text-xl font-extrabold text-slate-900 leading-tight">Access Restricted</h2>
          <p className="text-slate-500 text-xs mt-3 leading-relaxed">
            As a registered tutor, you are not authorized to browse other tutor listings. Tutors can discover nearby students who posted tuition requirements.
          </p>
          <div className="mt-6">
            <Link
              to="/tutor"
              className="bg-indigo-600 hover:bg-slate-800 text-white font-bold text-xs py-3 px-6 rounded-xl transition shadow-sm inline-block"
              id="goto-tutor-dash-btn"
            >
              Go to Find Students Hub
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-left mb-8 pb-4 border-b border-slate-200">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Discover Nearby Tutors</h1>
          <p className="text-slate-500 text-sm mt-1">
            Specify subjects, geography parameters or price thresholds in active filters below to lock matching classes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* SEARCH SIDEBAR FILTER */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 h-fit sticky top-20">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5 uppercase tracking-wider">
                <Filter className="h-4 w-4 text-indigo-600" /> Filter Criteria
              </h2>
              <button
                onClick={handleResetFilters}
                className="text-slate-400 hover:text-indigo-600 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                id="reset-filters-btn"
              >
                <RefreshCcw className="h-3 w-3" /> Clear
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="space-y-4" id="tutor-filter-form">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subject Keyword</label>
                <input
                  type="text"
                  placeholder="e.g., Maths, Physics"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                  id="filter-subject"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Area / Location</label>
                <input
                  type="text"
                  placeholder="e.g., Tambaram, Velachery"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                  id="filter-area"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 bg-slate-50/50 rounded-lg py-2 px-3 text-slate-750 focus:outline-none focus:border-indigo-500"
                  id="filter-city"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Pincode</label>
                <input
                  type="text"
                  placeholder="e.g., 600045"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                  id="filter-pincode"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Tuition Mode</label>
                <select
                  value={teachingMode}
                  onChange={(e) => setTeachingMode(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 bg-slate-50/50 rounded-lg py-2 px-3 text-slate-755 focus:outline-none focus:border-indigo-500"
                  id="filter-mode"
                >
                  <option value="all">Any Mode</option>
                  <option value="online">Online Tuition</option>
                  <option value="home">Home Visits</option>
                  <option value="both">Both</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Max Monthly budget</label>
                  <span className="text-[10px] font-bold text-indigo-600">{maxFees ? `₹${maxFees}` : "Any"}</span>
                </div>
                <input
                  type="number"
                  placeholder="e.g., 2000"
                  value={maxFees}
                  onChange={(e) => setMaxFees(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                  id="filter-fees"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl transition shadow-sm text-xs cursor-pointer flex items-center justify-center gap-1.5"
                id="filter-submit-btn"
              >
                <Search className="h-3.5 w-3.5" /> Search Now
              </button>
            </form>
          </div>

          {/* LISTINGS PANEL */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
              [1, 2, 3].map((v) => (
                <div key={v} className="bg-white rounded-2xl border border-slate-200/80 p-6 animate-pulse h-48" />
              ))
            ) : tutors.length > 0 ? (
              tutors.map((tutor) => (
                <div 
                  key={tutor._id} 
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden hover:border-slate-300 transition duration-150 flex flex-col md:flex-row group"
                >
                  {/* Tutor Avatar area */}
                  <div className="p-6 flex flex-col items-center justify-center bg-slate-50/50 border-b md:border-b-0 md:border-r border-slate-100 w-full md:w-52 flex-shrink-0">
                    <img
                      src={tutor.profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop"}
                      alt={tutor.tutorName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-sm flex-shrink-0"
                    />
                    
                    <div className="flex items-center gap-1 mt-3 bg-white py-1 px-3 border border-slate-200/60 rounded-full text-xs font-bold text-slate-700/80 shadow-sm">
                      <Star className="h-3.5 w-3.5 text-yellow-500 fill-current" />
                      {tutor.rating ? tutor.rating : "NEW"} 
                      <span className="text-slate-400 font-normal">({tutor.reviewCount})</span>
                    </div>

                    <div className="mt-2 text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Status</span>
                      <span className={`inline-block px-2.2 py-0.5 rounded-full text-[9px] font-extrabold capitalize mt-1 border ${
                        tutor.availabilityStatus === "available"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}>
                        {tutor.availabilityStatus}
                      </span>
                    </div>
                  </div>

                  {/* Info area */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-slate-800 text-lg leading-tight group-hover:text-indigo-600 transition">
                            {tutor.tutorName}
                          </h3>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-black uppercase tracking-wide">
                            Verified Tutor
                          </span>
                        </div>
                        <span className="text-sm font-black text-slate-900">
                          ₹{tutor.fees}<span className="text-slate-400 font-bold text-xs">/month</span>
                        </span>
                      </div>

                      <p className="text-slate-500 text-xs mt-1.5 font-semibold line-clamp-1 italic">
                        {tutor.qualification}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {tutor.subjects.map((sub, sIdx) => (
                          <span key={sIdx} className="text-xs font-semibold bg-slate-100 py-1 px-2.5 rounded-lg text-slate-600">
                            {sub}
                          </span>
                        ))}
                      </div>

                      <p className="mt-4 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {tutor.about}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {tutor.area}, {tutor.city} ({tutor.pincode})
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" /> {tutor.availability}
                        </span>
                        <span className="flex items-center gap-1 capitalize">
                          <Landmark className="h-3.5 w-3.5 text-slate-400" /> Mode: <strong>{tutor.teachingMode}</strong>
                        </span>
                      </div>

                      <Link 
                        to={`/tutors/${tutor._id}`} 
                        className="bg-slate-100 hover:bg-indigo-600 hover:text-white transition-colors duration-200 text-slate-700 text-xs font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-1 group-hover:border-indigo-600 self-end sm:self-auto"
                        id={`view-tutor-${tutor._id}`}
                      >
                        Learn More <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <p className="text-sm text-slate-500 font-medium">
                  We couldn't find any tutors matching those exact constraints.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition shadow-sm"
                  id="empty-reset-filters"
                >
                  Show All Tutors
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
