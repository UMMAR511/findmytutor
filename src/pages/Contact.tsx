import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle } from "lucide-react";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess("Message submitted successfully! This is a mock interaction for student portfolio purposes.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Contact SDE Portfolio Owner</h1>
          <p className="mt-2 text-slate-500 text-sm max-w-xl mx-auto">
            Have queries regarding codebase design patterns, recruitment options, or testing parameters? Reach out!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Info Side */}
          <div className="md:col-span-2 bg-slate-900 text-slate-100 p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-indigo-200 mb-6">Connect Directly</h3>
              
              <div className="space-y-6 text-xs text-slate-300 font-medium">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-indigo-400 mt-0.5" />
                  <div>
                    <h5 className="font-extrabold text-white text-[10px] uppercase block">Developer Email</h5>
                    <a href="mailto:ummarfahath42@gmail.com" className="hover:underline text-slate-100 font-bold block mt-0.5">ummarfahath42@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-indigo-400 mt-0.5" />
                  <div>
                    <h5 className="font-extrabold text-white text-[10px] uppercase block">Contact Phone</h5>
                    <p className="text-slate-100 font-bold block mt-0.5">+91 98765 43210</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-indigo-400 mt-0.5" />
                  <div>
                    <h5 className="font-extrabold text-white text-[10px] uppercase block">University Location</h5>
                    <p className="text-slate-100 font-bold block mt-0.5">Chennai, Tamil Nadu, India</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-800 pt-6 text-[10px] text-slate-400/80 leading-relaxed">
              FindMyTutor is a recruitment demonstration application built using Node/Express, React 19, and Tailwind.
            </div>
          </div>

          {/* Form Side */}
          <div className="md:col-span-3 p-8 sm:p-10">
            <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-1.5 uppercase tracking-wider text-xs">
              <HelpCircle className="h-4.5 w-4.5 text-indigo-600" /> Send Portfolio Message
            </h3>

            {success && (
              <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 rounded text-xs font-semibold leading-relaxed">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" id="contact-form">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Jane Cooper"
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl py-2.5 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all bg-slate-50/50"
                  id="contact-name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Your Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., jane@example.com"
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl py-2.5 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all bg-slate-50/50"
                  id="contact-email"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-0.5">Message Content</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask questions about GitHub patterns, deployment pipelines, configuration parameters, or schedule an SDE interview meeting..."
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl py-2.5 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all bg-slate-50/50"
                  id="contact-message"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer text-xs shadow-sm"
                id="contact-submit"
              >
                <Send className="h-3.5 w-3.5" /> Submit Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
