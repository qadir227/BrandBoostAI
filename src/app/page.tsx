
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Layout, PenTool, CheckCircle2, Play } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const perfumeImage = PlaceHolderImages.find(img => img.id === 'perfume-ad')?.imageUrl || "https://picsum.photos/seed/perfume/800/800";

  return (
    <div className="flex flex-col min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <header className="px-6 lg:px-12 h-20 flex items-center border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center justify-center space-x-2" href="/">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">BrandBoost AI</span>
        </Link>
        <nav className="ml-auto flex gap-6 sm:gap-10">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#features">
            Features
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/dashboard">
            Dashboard
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/brand">
            Brand DNA
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 px-6 lg:px-12">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 relative z-10">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm border border-primary/20 animate-pulse">
                <Sparkles className="w-4 h-4 mr-2" />
                Next-Gen Social Media Agent
              </div>
              <h1 className="font-headline text-5xl lg:text-7xl font-bold tracking-tight leading-tight">
                Your Brand, <span className="text-primary italic">Automated.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-[600px] leading-relaxed">
                BrandBoost AI acts as your junior social media manager and designer. It learns your brand DNA and generates postable visuals and videos for LinkedIn and Instagram in seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="h-14 px-8 rounded-full text-lg shadow-lg hover:shadow-primary/25 transition-all">
                  <Link href="/create">
                    Start Creating <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-14 px-8 rounded-full text-lg">
                  View Demo
                </Button>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  Brand Aware
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  Self-Critiquing
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  Human-in-loop
                </div>
              </div>
            </div>
            <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
               <div className="relative bg-white border rounded-2xl shadow-2xl overflow-hidden aspect-video lg:aspect-square flex items-center justify-center">
                  <Image 
                    src={perfumeImage}
                    alt="Perfume advertisement preview"
                    fill
                    className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                    data-ai-hint="woman perfume"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 text-white">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:scale-110 transition-transform cursor-pointer">
                        <Play className="w-8 h-8 text-white fill-white ml-1" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl font-headline font-semibold italic">"Generate a premium social ad for our new fragrance..."</p>
                      <p className="text-sm opacity-80 mt-2 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent" />
                        High-Fidelity AI Video Ready
                      </p>
                    </div>
                  </div>
               </div>
            </div>
          </div>
          
          {/* Background shapes */}
          <div className="absolute top-0 right-0 -z-10 w-1/2 h-1/2 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 -z-10 w-1/3 h-1/3 bg-accent/5 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2"></div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white/50 border-t">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-headline font-bold">Intelligent Content Workflows</h2>
              <p className="text-muted-foreground">More than just a generator—an agentic partner for your marketing team.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-8 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <Layout className="text-primary w-6 h-6" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-3">Brand DNA Extraction</h3>
                <p className="text-muted-foreground leading-relaxed">Simply provide your website or existing posts. Our AI infers your voice, colors, and layout styles to stay perfectly on-brand.</p>
              </div>
              <div className="p-8 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-6">
                  <PenTool className="text-accent w-6 h-6" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-3">Automated Generation</h3>
                <p className="text-muted-foreground leading-relaxed">Turn a simple intent into high-fidelity captions, background images, and optimized text overlays tailored for mobile feeds.</p>
              </div>
              <div className="p-8 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <Sparkles className="text-primary w-6 h-6" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-3">Self-Feedback Loop</h3>
                <p className="text-muted-foreground leading-relaxed">Our agent critiques its own work 3 times before you ever see it, ensuring readability, impact, and brand consistency.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tight text-primary">BrandBoost AI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 BrandBoost AI. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Twitter</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">LinkedIn</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
