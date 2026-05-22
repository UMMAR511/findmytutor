import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { TutorProfile } from "../types";
import { Search, MapPin, Sparkles, BookOpen, Star, UserCheck, ShieldCheck, ArrowRight, BookMarked, Layers, GraduationCap } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const [featuredTutors, setFeaturedTutors] = useState<TutorProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Search basic states
  const [subject, setSubject] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Chennai");

  useEffect(() => {
    async function fetchTutors() {
      try {
        const response = await api.get("/tutors");
        // Filter out tutors with highest ratings to serve as featured
        const sorted = (response.data as TutorProfile[])
          .slice(0, 3);
        setFeaturedTutors(sorted);
      } catch (err) {
        console.error("Failed to load featured tutors.", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTutors();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (subject) queryParams.set("subject", subject);
    if (area) queryParams.set("area", area);
    if (city) queryParams.set("city", city);
    navigate(`/tutors?${queryParams.toString()}`);
  };

  const handleSubjectClick = (sub: string) => {
    navigate(`/tutors?subject=${encodeURIComponent(sub)}`);
  };

  const popularSubjects = [
    { name: "Mathematics", icon: "📐", count: "12+ Tutors" },
    { name: "Physics", icon: "⚡", count: "8+ Tutors" },
    { name: "Chemistry", icon: "🧪", count: "6+ Tutors" },
    { name: "English Literature", icon: "📚", count: "5+ Tutors" },
    { name: "IIT-JEE Maths", icon: "🚀", count: "4+ Tutors" },
    { name: "Grammar & Speaking", icon: "🗣️", count: "9+ Tutors" }
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* HERO SECTION WITH EMBEDDED SEARCH BAR */}
      <section className="relative bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-950 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Direct, reliable tutor matching nearby
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Find the Perfect Local <span className="text-indigo-300">Home or Online</span> Tutor
          </h1>
          
          <p className="mt-6 text-lg sm:text-xl text-indigo-100 max-w-2xl mx-auto font-normal">
            Discover highly qualified teachers in your area. Specialized boarding preparation, JEE coaching, languages, and core school subjects.
          </p>

          {/* Core Search Container */}
          <form 
            onSubmit={handleSearchSubmit}
            className="mt-10 bg-white p-4 sm:p-5 rounded-2xl shadow-xl max-w-4xl mx-auto text-slate-800 border border-slate-200/50"
            id="home-search-form"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Subject box */}
              <div className="relative">
                <label className="block text-left text-xs font-semibold text-slate-500 mb-1 ml-1 uppercase tracking-wider">What subject?</label>
                <div className="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus-within:bg-white focus-within:border-indigo-500 transition-all">
                  <BookOpen className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="e.g., Maths, Physics, English"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-sm font-medium focus:outline-none bg-transparent text-slate-800 placeholder-slate-400"
                    id="search-subject-input"
                  />
                </div>
              </div>

              {/* Area box */}
              <div className="relative">
                <label className="block text-left text-xs font-semibold text-slate-500 mb-1 ml-1 uppercase tracking-wider">Where? (Area or Pincode)</label>
                <div className="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus-within:bg-white focus-within:border-indigo-500 transition-all">
                  <MapPin className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="e.g., Tambaram, Velachery, 600045"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full text-sm font-medium focus:outline-none bg-transparent text-slate-800 placeholder-slate-400"
                    id="search-area-input"
                  />
                </div>
              </div>

              {/* City or Search CTA button */}
              <div>
                <label className="block text-left text-xs font-semibold text-slate-500 mb-1 ml-1 uppercase tracking-wider">City</label>
                <div className="flex gap-2">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="border border-slate-200 rounded-xl px-2 py-2.5 bg-slate-50 focus:outline-none focus:border-indigo-500 font-medium text-sm text-slate-700 w-1/3"
                    id="search-city-select"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                  </select>
                  
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition duration-150 flex items-center justify-center gap-2 text-sm shadow-md shadow-indigo-100"
                    id="search-submit-btn"
                  >
                    <Search className="h-4 w-4" /> Find Tutors
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mt-3 flex flex-wrap gap-2 justify-start items-center ml-1 text-slate-500 text-xs">
              <span className="font-semibold text-slate-600">Popular:</span>
              <button type="button" onClick={() => handleSubjectClick("Maths")} className="hover:text-indigo-600 font-medium border-r border-slate-200 pr-2">Mathematics</button>
              <button type="button" onClick={() => handleSubjectClick("Physics")} className="hover:text-indigo-600 font-medium border-r border-slate-200 pr-2">Physics</button>
              <button type="button" onClick={() => handleSubjectClick("JEE")} className="hover:text-indigo-600 font-medium border-r border-slate-200 pr-2">JEE Prep</button>
              <button type="button" onClick={() => handleSubjectClick("English")} className="hover:text-indigo-600 font-medium">English Literature</button>
            </div>
          </form>
        </div>
      </section>

      {/* POPULAR SUBJECTS SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Popular Subjects for Learning</h2>
          <p className="mt-2 text-slate-600 text-sm max-w-xl mx-auto">
            Choose from specialized teachers with verified curriculum frameworks.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {popularSubjects.map((subjectItem, idx) => (
            <button
              key={idx}
              onClick={() => handleSubjectClick(subjectItem.name)}
              className="bg-white hover:bg-indigo-50/50 hover:border-indigo-200 p-5 rounded-2xl border border-slate-200/60 shadow-sm text-center transition group hover:-translate-y-1 cursor-pointer duration-150 flex flex-col items-center"
            >
              <span className="text-3xl mb-3 block group-hover:scale-110 transition">{subjectItem.icon}</span>
              <h3 className="font-bold text-slate-800 text-sm leading-tight">{subjectItem.name}</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">{subjectItem.count}</p>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED TUTORS SECTION */}
      <section className="bg-slate-100/70 border-y border-slate-200/50 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Featured Tutors Nearby</h2>
              <p className="mt-2 text-slate-600 text-sm max-w-xl">
                Qualified educators selected based on active positive student inquiries and validated credentials.
              </p>
            </div>
            <Link 
              to="/tutors" 
              className="mt-4 md:mt-0 text-indigo-600 hover:text-indigo-700 font-semibold text-sm flex items-center gap-1 group"
            >
              Verify all tutors <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              [1, 2, 3].map((v) => (
                <div key={v} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse h-64" />
              ))
            ) : featuredTutors.length > 0 ? (
              featuredTutors.map((tutor) => (
                <div 
                  key={tutor._id} 
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition duration-200"
                >
                  <div className="p-6">
                    <div className="flex gap-4 items-start">
                      <img
                        src={tutor.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop"}
                        alt={tutor.tutorName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-full object-cover border-2 border-slate-100 flex-shrink-0"
                      />
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[10px] font-bold tracking-wide uppercase mb-1">
                          {tutor.teachingMode} tuition
                        </span>
                        <h3 className="font-bold text-slate-800 text-base leading-tight">
                          {tutor.tutorName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 lines-clamp-1 italic font-medium">
                          {tutor.qualification}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1">
                      {tutor.subjects.slice(0, 3).map((sub, sIdx) => (
                        <span key={sIdx} className="text-xs bg-slate-100 py-1 px-2.5 rounded-lg text-slate-600 font-semibold">
                          {sub}
                        </span>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {tutor.about}
                    </p>

                    <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-3 text-center gap-2">
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase">Experience</p>
                        <p className="text-sm font-bold text-slate-800 mt-0.5">{tutor.experience} Yrs</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase">Monthly Fees</p>
                        <p className="text-sm font-bold text-slate-800 mt-0.5">₹{tutor.fees}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase">Rating</p>
                        <p className="text-sm font-bold text-yellow-600 flex items-center justify-center gap-0.5 mt-0.5">
                          <Star className="h-3.5 w-3.5 fill-current" /> {tutor.rating || "NEW"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> {tutor.area}, {tutor.city}
                    </span>
                    <Link 
                      to={`/tutors/${tutor._id}`} 
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 text-slate-500 text-sm font-medium">
                No tutors profiles configured yet. Sign up as a tutor!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">How FindMyTutor Works</h2>
          <p className="mt-2 text-slate-600 text-sm max-w-xl mx-auto">
            A simple, lightweight discovery process for both students and tutors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/60 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              1
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Search Nearby</h3>
            <p className="mt-2 text-slate-500 text-sm leading-relaxed">
              Filter tutor listings based on subjects, area keywords, matching pincodes, budget thresholds or direct tuition mode preferences.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/60 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              2
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Send Free Inquiry</h3>
            <p className="mt-2 text-slate-500 text-sm leading-relaxed">
              Log in as a student to compose a direct inquiry. Specify your targets, requested schedules or syllabus queries transparently.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/60 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              3
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Tutor Confirms</h3>
            <p className="mt-2 text-slate-500 text-sm leading-relaxed">
              Tutors review incoming student inquiries on their personal dashboards and accept or reject based on matching chemistry or availability.
            </p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black tracking-tight text-white">Loved by Students & Tutors</h2>
            <p className="mt-2 text-indigo-200 text-xs uppercase tracking-widest font-bold font-bold">Feedback from our communities</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-yellow-500 mb-3 text-sm">
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
              </div>
              <p className="text-slate-300 text-sm leading-relaxed italic">
                "Finding a local chemistry tutor near Velachery was very convenient. Priya's explanations of organic structures are super helpful."
              </p>
              <div className="mt-4 border-t border-slate-700/60 pt-3 text-xs flex justify-between">
                <span className="font-bold text-slate-200">- Arun (Class 12 CBSE student)</span>
                <span className="text-slate-500">Student User</span>
              </div>
            </div>

            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-yellow-500 mb-3 text-sm">
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
              </div>
              <p className="text-slate-300 text-sm leading-relaxed italic">
                "As an IIT Madras B.Tech student, teaching part-time is highly rewarding. FindMyTutor sends genuine student inquiries with contact details instantly!"
              </p>
              <div className="mt-4 border-t border-slate-700/60 pt-3 text-xs flex justify-between">
                <span className="font-bold text-slate-200">- Priya Sharma (Tutor)</span>
                <span className="text-slate-500">Educator</span>
              </div>
            </div>

            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-yellow-500 mb-3 text-sm">
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
              </div>
              <p className="text-slate-300 text-sm leading-relaxed italic">
                "Finding boards revision classes for my daughter was simple. We quickly matched with Rajesh, who conducts sessions at Tambaram."
              </p>
              <div className="mt-4 border-t border-slate-700/60 pt-3 text-xs flex justify-between">
                <span className="font-bold text-slate-200">- Mrs. Balakrishnan</span>
                <span className="text-slate-500">Parent</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2 text-slate-100 font-bold text-lg">
            <GraduationCap className="h-6 w-6 text-indigo-500" />
            <span>FindMyTutor</span>
          </div>
          <p className="text-xs text-slate-500 text-center md:text-right">
            © 2026 FindMyTutor. Built as a student graduation portfolio project for tech placement.
          </p>
        </div>
      </footer>
    </div>
  );
}
