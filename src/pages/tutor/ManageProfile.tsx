import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { TutorProfile } from "../../types";
import { useNavigate, Link } from "react-router-dom";
import { Save, User, Laptop, MapPin, CheckCircle, Smartphone } from "lucide-react";

export default function ManageProfile() {
  const navigate = useNavigate();

  // Loading/feedback states
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [qualification, setQualification] = useState("");
  const [subjects, setSubjects] = useState("");
  const [experience, setExperience] = useState("");
  const [fees, setFees] = useState("");
  const [teachingMode, setTeachingMode] = useState<"online" | "home" | "both">("both");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Chennai");
  const [pincode, setPincode] = useState("");
  const [about, setAbout] = useState("");
  const [languages, setLanguages] = useState("");
  const [availability, setAvailability] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState<"available" | "busy">("available");
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    async function fetchMyProfile() {
      try {
        const response = await api.get("/tutors/my-profile/view");
        const prof = response.data as TutorProfile;
        
        setQualification(prof.qualification);
        setSubjects(prof.subjects.join(", "));
        setExperience(String(prof.experience));
        setFees(String(prof.fees));
        setTeachingMode(prof.teachingMode);
        setAddress(prof.address);
        setArea(prof.area);
        setCity(prof.city);
        setPincode(prof.pincode);
        setAbout(prof.about);
        setLanguages(prof.languages.join(", "));
        setAvailability(prof.availability);
        setAvailabilityStatus(prof.availabilityStatus);
        setProfileImage(prof.profileImage || "");
      } catch (err) {
        // Safe to ignore if profile didn't exist yet!
        console.log("No profile registered yet. Tutor can construct it.");
      } finally {
        setLoading(false);
      }
    }
    fetchMyProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);

    if (!qualification || !subjects || !experience || !fees || !address || !area || !pincode || !about || !languages || !availability) {
      setError("Please write all mandatory attributes config.");
      return;
    }

    try {
      const payload = {
        qualification,
        subjects: subjects.split(",").map((s) => s.trim()).filter(Boolean),
        experience: Number(experience),
        fees: Number(fees),
        teachingMode,
        address,
        area,
        city,
        pincode,
        about,
        languages: languages.split(",").map((l) => l.trim()).filter(Boolean),
        availability,
        availabilityStatus,
        profileImage: profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop"
      };

      await api.post("/tutors/my-profile", payload);
      setSuccess("Tutor specifications updated successfully! Redirecting back...");
      setTimeout(() => {
        navigate("/tutor");
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to catalog tutor settings.");
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center p-8">
        <div className="text-center font-bold text-slate-500 animate-pulse text-xs">Loading specs editor...</div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        <div className="mb-8 pb-4 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest"><Link to="/tutor" className="hover:text-blue-600">Inquiries Dashboard</Link> / Configuration</span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Configure Educator Profile</h1>
          <p className="text-slate-500 text-sm mt-1">
            Build your public credentials profile. Verify subjects, fees targets, map areas, and biography specs.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10">
          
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

          <form onSubmit={handleSubmit} className="space-y-6" id="tutor-profile-form">
            
            {/* QUALIFICATION */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Professional Qualification</label>
              <input
                type="text"
                required
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. M.Sc. Mathematics, 8 Years CBSE/IIT JEE Coaching Stamina"
                className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                id="tutor-qualification"
              />
              <span className="text-[10px] text-slate-400 block mt-1">Write your main degree and target syllabus capabilities.</span>
            </div>

            {/* SUBJECTS & LANGUAGES SECTOR */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Subjects Catalogue</label>
                <input
                  type="text"
                  required
                  value={subjects}
                  onChange={(e) => setSubjects(e.target.value)}
                  placeholder="e.g. Maths, Calculus, IIT-JEE Maths"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                  id="tutor-subjects"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Separate subjects with commas.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Languages known</label>
                <input
                  type="text"
                  required
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                  placeholder="e.g. English, Tamil, Hindi"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                  id="tutor-languages"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Separate languages with commas.</span>
              </div>
            </div>

            {/* EXPERIENCE & FEES SECTOR */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Years Experience</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                  id="tutor-experience"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Monthly fees Rate (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  placeholder="e.g. 1500"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                  id="tutor-fees"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Tuition mode</label>
                <select
                  value={teachingMode}
                  onChange={(e) => setTeachingMode(e.target.value as any)}
                  className="w-full border border-slate-200 bg-slate-50/50 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-760 focus:outline-none"
                  id="tutor-mode"
                >
                  <option value="online">Online Tuition</option>
                  <option value="home">Home Visits</option>
                  <option value="both">Both Available</option>
                </select>
              </div>
            </div>

            {/* ADDRESS SECTION */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <MapPin className="h-4.5 w-4.5 text-blue-600" /> Location parameters
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50/50 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-765 focus:outline-none"
                    id="tutor-city"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                  </select>
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Area Namespace</label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Tambaram"
                    className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none"
                    id="tutor-area"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Pincode</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 600045"
                    className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none"
                    id="tutor-pincode"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Physical Address Location</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. No 12, Gandhi Nagar, 2nd Cross Street"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none"
                  id="tutor-address"
                />
              </div>
            </div>

            {/* DETAILS & TIMING */}
            <div className="border-t border-slate-100 pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Hours Availability Timing</label>
                <input
                  type="text"
                  required
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. Weekdays 5 PM - 8 PM, Sat 10 AM - 4 PM"
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none"
                  id="tutor-availability"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Availability state</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value as any)}
                  className="w-full border border-slate-200 bg-slate-50/50 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-770 focus:outline-none"
                  id="tutor-availability-status"
                >
                  <option value="available">Available (Taking Students)</option>
                  <option value="busy">Busy (Full roster)</option>
                </select>
              </div>
            </div>

            {/* PROFILE IMAGE URL */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Profile Avatar Image Link</label>
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="e.g. https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
                className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none"
                id="tutor-profile-image"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Specify an absolute Unsplash image link or leave empty to allow clean fallbacks.</span>
            </div>

            {/* BIO narrative */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Biography & Class Narrative</label>
              <textarea
                rows={6}
                required
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Write an introduction, detail teaching philosophies, explain board preparation frameworks (CBSE/ICSE), or set weekly testing structures clearly..."
                className="w-full border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-50/50 focus:outline-none focus:border-blue-500"
                id="tutor-about"
              />
            </div>

            {/* SAVE BUTTON */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
              id="tutor-profile-submit"
            >
              <Save className="h-4 w-4" /> Save and Publish Specs
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
