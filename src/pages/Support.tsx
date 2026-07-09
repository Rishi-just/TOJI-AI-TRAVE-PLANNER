import React from 'react';
import { Mail, MessageCircle, FileText } from 'lucide-react';

export default function Support() {
  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">Support</h2>
        <p className="text-slate-400 text-sm mt-1">Need backup? We got you.</p>
      </header>

      <div className="max-w-2xl space-y-6">
        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg flex items-start gap-4 hover:border-violet-500/30 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
            <MessageCircle size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Live Chat</h3>
            <p className="text-sm text-slate-400">Talk to Toji's handlers directly. Average response time: instantly.</p>
          </div>
        </div>

        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg flex items-start gap-4 hover:border-violet-500/30 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
            <Mail size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Email Us</h3>
            <p className="text-sm text-slate-400">Send a detailed request to rishinagar60@gmail.com</p>
          </div>
        </div>

        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg flex items-start gap-4 hover:border-violet-500/30 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
            <FileText size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">FAQ</h3>
            <p className="text-sm text-slate-400">Read the manual before you ask something stupid.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
