"use client";

import React, { useState } from "react";
import { Headphones, Mail, Phone, MessageSquare, Send } from "lucide-react";

export default function SupportPage() {
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitted, setTicketSubmitted] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | HELP & TICKETING
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Client Support Desk
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Direct assistance with deposit verifications, withdrawals and portfolio queries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 card p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#172C24]">Open Support Request</h2>
          {ticketSubmitted ? (
            <div className="p-4 rounded-xl bg-[#EAF6F0] border border-[#16825D]/30 text-xs text-[#16825D]">
              Ticket #TKT-8842 logged with priority. An operations specialist will respond within 2 business hours.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setTicketSubmitted(true);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-[#172C24] mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="e.g. Inquiry regarding UTR verification PI-789012"
                  className="w-full px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white focus:outline-none focus:border-[#153D32]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#172C24] mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe your inquiry in detail..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white focus:outline-none focus:border-[#153D32]"
                />
              </div>
              <button type="submit" className="btn-emerald px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                <Send className="w-3.5 h-3.5" /> Submit Request
              </button>
            </form>
          )}
        </div>

        <div className="md:col-span-5 card p-6 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#172C24]">Direct Channels</h3>
          <div className="space-y-3 text-xs text-[#6D746E]">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#153D32]" />
              <span>support@instainvest.in</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#153D32]" />
              <span>+91 22 4987 6543</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] text-[11px]">
              Fiduciary desk active Monday through Friday, 09:00 AM – 06:00 PM IST.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
