"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, Loader2, AlertCircle, Trophy } from "lucide-react";

const DEMO_USERS = [
  { label: "Alice Dupont — HOD Sales",   email: "alice@company.com"   },
  { label: "Claire Morel — HR Admin",    email: "claire@company.com"  },
  { label: "David Leclerc — HRBP Sales", email: "david@company.com"   },
  { label: "Bob Martin — HOD IT",        email: "bob@company.com"     },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(form.email, form.password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Identifiants incorrects. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: "password123" });

  return (
    <div className="min-h-screen flex bg-surface" style={{
      backgroundImage: "radial-gradient(ellipse 60% 60% at 70% 40%, rgba(224,123,0,0.07), transparent), radial-gradient(ellipse 40% 50% at 10% 80%, rgba(224,123,0,0.04), transparent)"
    }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-12 border-r border-white/[0.05]">
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold text-white tracking-tight">Wall Of Fame</span>
          </div>

          <h1 className="font-display text-5xl font-bold text-white leading-[1.1] mb-6">
            Reconnaissez<br />
            <span className="text-brand-400">l'excellence</span><br />
            au quotidien
          </h1>
          <p className="text-white/40 text-lg leading-relaxed">
            La plateforme officielle de nomination et d'élection du meilleur employé du mois.
          </p>
        </div>

        <div className="space-y-4">
          {[
            { step: "01", label: "Nomination", desc: "Les HOD nominent leurs meilleurs agents" },
            { step: "02", label: "Élection",   desc: "Vote pour désigner le lauréat" },
            { step: "03", label: "Résultats",  desc: "Publication du meilleur employé du mois" },
          ].map(({ step, label, desc }) => (
            <div key={step} className="flex items-center gap-4">
              <span className="font-mono text-xs text-brand-500 font-bold w-6 shrink-0">{step}</span>
              <div className="h-px flex-1 bg-white/5" />
              <div className="text-right">
                <p className="text-sm font-semibold text-white">{label}</p>
                <p className="text-xs text-white/30">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
              <Trophy className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-white">Wall Of Fame</span>
          </div>

          <div className="card border-white/[0.08]">
            <h2 className="font-display text-2xl font-bold text-white mb-1">Connexion</h2>
            <p className="text-white/40 text-sm mb-8">Accédez à votre espace de reconnaissance</p>

            <form onSubmit={handle} className="space-y-5">
              <div>
                <label className="input-label">Adresse e-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  <input
                    type="email" required
                    className="input pl-10"
                    placeholder="votre@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="input-label">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  <input
                    type="password" required
                    className="input pl-10"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              </div>

              {error && (
                <div className="alert-error">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full justify-center py-3" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
                {loading ? "Connexion en cours…" : "Se connecter"}
              </button>
            </form>
          </div>

          {/* Demo shortcuts */}
          <div className="mt-6">
            <p className="text-xs text-white/25 text-center mb-3 uppercase tracking-wider font-semibold">Comptes de démonstration</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map(({ label, email }) => (
                <button
                  key={email}
                  onClick={() => fillDemo(email)}
                  className="text-left rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/10 px-3 py-2.5 transition-all duration-200 group"
                >
                  <p className="text-xs font-semibold text-white/70 group-hover:text-white transition-colors leading-tight">{label.split(" — ")[0]}</p>
                  <p className="text-[10px] text-white/30 group-hover:text-white/50 transition-colors mt-0.5">{label.split(" — ")[1]}</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-white/20 text-center mt-3">Mot de passe universel : <code className="text-white/40 font-mono">password123</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
