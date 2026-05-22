import React from "react";
import { GraduationCap, Code2, Users, SearchCode, Database, CheckCircle } from "lucide-react";

export default function About() {
  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm">
        <div className="text-center mb-10">
          <GraduationCap className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">About FindMyTutor</h1>
          <p className="mt-2 text-slate-500 text-sm">
            A location-based tutor matching platform built as a student developer portfolio project.
          </p>
        </div>

        <section className="space-y-8 text-slate-600 text-sm leading-relaxed">
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-1.5 uppercase tracking-wider text-xs">
              <CheckCircle className="h-4.5 w-4.5 text-indigo-600" /> Project Objective
            </h2>
            <p>
              FindMyTutor is an SDE internship-level full-stack web application designed to bridge the communication gap between high-school/college students and qualified private tutors within specific local micro-areas (such as Tambaram, Velachery, or Anna Nagar).
            </p>
            <p className="mt-2">
              Instead of complex GIS mapping frameworks, this application leverages clean relational keyword queries to match students with active local instructors. This ensures the tech overhead is lightweight and matches the pragmatics of a student-built MVP.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-1.5 uppercase tracking-wider text-xs">
              <Code2 className="h-4.5 w-4.5 text-indigo-600" /> Technical Architecture
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/50">
                <h4 className="font-bold text-slate-700 text-xs uppercase mb-1">Frontend Layer</h4>
                <p className="text-slate-500 text-xs">React with Tailwind CSS styling, React Router DOM SPA navigation, and Axios interceptors for JWT state propagation.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/50">
                <h4 className="font-bold text-slate-700 text-xs uppercase mb-1">Backend Server</h4>
                <p className="text-slate-500 text-xs">An Express REST framework executing controller actions, validating request bodies, and administering role checks.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/50">
                <h4 className="font-bold text-slate-700 text-xs uppercase mb-1">Data Storage</h4>
                <p className="text-slate-500 text-xs">Mongoose schema modeling for MongoDB Atlas, falling back gracefully to persistent JSON local file databases during dev sandbox previews.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-medium text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Database className="h-4.5 w-4.5 text-indigo-500" /> Sandboxed Preview Persistence Enabled
            </span>
            <span>
              Author: Student Software Engineer (Portfolio Project)
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
