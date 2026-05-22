import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { FavoriteItem } from "../../types";
import { Link } from "react-router-dom";
import { Heart, Trash2, MapPin, Star, GraduationCap, ChevronRight } from "lucide-react";

export default function Favorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const response = await api.get("/favorites");
        setFavorites(response.data);
      } catch (err) {
        console.error("Failed to load favorites database lists", err);
      } finally {
        setLoading(false);
      }
    }
    loadFavorites();
  }, []);

  const handleRemoveFavorite = async (tutorUserId: string) => {
    try {
      await api.delete(`/favorites/${tutorUserId}`);
      setFavorites(favorites.filter((fav) => fav.tutorId !== tutorUserId));
    } catch (err) {
      console.error("Failed to remove favorite", err);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        <div className="mb-8 pb-4 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest"><Link to="/student" className="hover:text-blue-600">Student Dashboard</Link> / Favorites</span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Heart className="h-7 w-7 text-red-600 fill-current" /> Saved Tutors
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Re-consult your stored bookmarked profiles below.
          </p>
        </div>

        {loading ? (
          <div className="text-center font-bold text-slate-400 py-12 animate-pulse text-xs">Retrieving bookmarks...</div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {favorites.map((fav) => {
              const profile = fav.profile;
              if (!profile) return null;
              return (
                <div 
                  key={fav._id} 
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition duration-150 flex flex-col justify-between"
                  id={`fav-${fav._id}`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex gap-3">
                        <img
                          src={profile.profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop"}
                          alt={profile.tutorName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border border-slate-100"
                        />
                        <div>
                          <h3 className="font-bold text-slate-800 text-sm">{profile.tutorName}</h3>
                          <span className="text-[10px] bg-blue-50 text-blue-600 py-0.5 px-2 rounded font-bold uppercase tracking-wide mt-1 inline-block capitalize">{profile.teachingMode} tuition</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveFavorite(fav.tutorId)}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg border border-slate-100 hover:border-red-100 transition-all cursor-pointer"
                        title="Delete Bookmark"
                        id={`delete-fav-${fav._id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-blue-600 font-bold text-xs mt-3 flex items-center gap-1">
                      <GraduationCap className="h-4 w-4" /> {profile.qualification}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {profile.subjects.slice(0, 3).map((sub, idx) => (
                        <span key={idx} className="text-[10px] font-bold bg-slate-100 py-0.5 px-2 rounded-lg text-slate-600">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> {profile.area}, {profile.city}
                    </span>
                    <Link 
                      to={`/tutors/${profile._id}`} 
                      className="text-blue-600 font-bold hover:underline flex items-center gap-0.5"
                    >
                      View Profile <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
            <Heart className="h-10 w-10 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-medium leading-relaxed">No local tutor bookmarks saved yet.</p>
            <Link 
              to="/tutors" 
              className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition"
            >
              Search Tutors Directory
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
