import Link from 'next/link';
import { Sparkles, Zap, Users, TrendingUp } from 'lucide-react';

const features = [
  { icon: Zap, label: 'Brand DNA Extraction', desc: 'AI learns your voice in seconds' },
  { icon: Users, label: 'Human-in-the-Loop', desc: 'You stay in control, always' },
  { icon: TrendingUp, label: 'Agentic Self-Feedback', desc: '3 review loops before you see it' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-[#1e8fc2] to-[#00C698] flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
            <Sparkles className="text-white w-7 h-7" />
          </div>
          <span className="font-headline font-bold text-2xl text-white tracking-tight">BrandBoost AI</span>
        </Link>

        {/* Hero copy */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl font-headline font-bold text-white leading-tight">
              Your brand.<br />
              <span className="text-white/80">On autopilot.</span>
            </h1>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">
              The AI social media manager that learns your brand DNA and generates postable content at machine speed.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-4">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{label}</p>
                  <p className="text-white/60 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom quote */}
        <div className="relative z-10">
          <p className="text-white/50 text-xs">
            © 2024 BrandBoost AI · Built for marketers, by AI
          </p>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl text-primary">BrandBoost AI</span>
        </div>
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
