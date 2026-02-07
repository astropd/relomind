"use client";

import { useState } from "react";
import { useUser } from "@/lib/context/UserContext";
import { Sparkles, ArrowRight, User, Briefcase, Heart, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export default function UserOnboarding() {
  const { user, isLoading, updateUser } = useUser();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    name: user.name || "",
    profession: user.profession || "",
    interests: user.interests.join(", ") || "",
    maxRent: user.budget.maxRent.toString(),
    monthlyLiving: user.budget.monthlyLiving.toString(),
  });

  if (isLoading) return null; // Wait for hydration
  if (user.isInitialized) return null;

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Finish
      updateUser({
        name: formData.name,
        profession: formData.profession,
        interests: formData.interests.split(",").map(s => s.trim()).filter(Boolean),
        budget: {
          currency: "JPY",
          maxRent: parseInt(formData.maxRent) || 150000,
          monthlyLiving: parseInt(formData.monthlyLiving) || 300000
        },
        isInitialized: true
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Sparkles className="text-violet-400" size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-serif text-white">Initialize Neural Link</h2>
              <p className="text-neutral-400 text-sm">Calibrating NomadOS for your personal profile.</p>
            </div>
          </div>

          <div className="space-y-6">
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-2">
                    <User size={12} />
                    Identity
                  </label>
                  <input 
                    type="text" 
                    placeholder="What should I call you?"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-violet-500/50 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-2">
                    <Briefcase size={12} />
                    Profession
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Software Engineer, Designer..."
                    value={formData.profession}
                    onChange={(e) => setFormData({...formData, profession: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-violet-500/50 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-2">
                    <Heart size={12} />
                    Interests & Lifestyle
                  </label>
                  <textarea 
                    placeholder="e.g. Coffee, Hiking, Techno, Co-working spaces..."
                    value={formData.interests}
                    onChange={(e) => setFormData({...formData, interests: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-violet-500/50 outline-none transition-all h-32 resize-none"
                  />
                  <p className="text-[10px] text-neutral-500">Comma separated values help the matching algorithm.</p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-2">
                    <Wallet size={12} />
                    Financial Parameters (JPY)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <span className="text-[10px] text-neutral-400">Max Monthly Rent</span>
                        <input 
                            type="number" 
                            value={formData.maxRent}
                            onChange={(e) => setFormData({...formData, maxRent: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-cyan-500/50 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-1">
                        <span className="text-[10px] text-neutral-400">Monthly Living Budget</span>
                        <input 
                            type="number" 
                            value={formData.monthlyLiving}
                            onChange={(e) => setFormData({...formData, monthlyLiving: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-cyan-500/50 outline-none transition-all"
                        />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div className="flex gap-1">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={cn("w-2 h-2 rounded-full transition-colors", i === step ? "bg-white" : "bg-white/20")} />
                    ))}
                </div>
                <button 
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-full font-medium hover:scale-105 transition-transform"
                >
                    {step === 3 ? "Initialize" : "Next"}
                    <ArrowRight size={14} />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
