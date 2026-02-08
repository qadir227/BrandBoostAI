"use client";

import { useState } from 'react';
import { analyzeBrandVoice, BrandVoiceAnalysisOutput } from '@/ai/flows/brand-voice-analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Palette, 
  Globe, 
  Instagram, 
  Linkedin, 
  Loader2, 
  CheckCircle, 
  Sparkles, 
  Search,
  Target,
  Info,
  AlertTriangle,
  Layers
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function BrandPage() {
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<BrandVoiceAnalysisOutput | null>(null);

  const [form, setForm] = useState({
    websiteUrl: '',
    linkedInUrl: '',
    instagramHandle: ''
  });

  async function handleAnalyze() {
    if (!form.websiteUrl && !form.linkedInUrl && !form.instagramHandle) {
      toast({
        title: "No Sources Provided",
        description: "Please provide at least one URL or social handle for the agent to investigate.",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeBrandVoice({
        websiteUrl: form.websiteUrl || undefined,
        linkedInUrl: form.linkedInUrl || undefined,
        instagramHandle: form.instagramHandle || undefined
      });
      setResult(analysis);
      toast({
        title: "DNA Extraction Complete",
        description: `Successfully analyzed ${analysis.companyName}.`
      });
    } catch (error) {
      toast({
        title: "Extraction Failed",
        description: "The agent encountered an error visiting the provided sources.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div className="space-y-2">
          <Badge variant="secondary" className="px-3 py-1 bg-primary/10 text-primary border-primary/20">
            Automated Discovery
          </Badge>
          <h2 className="text-4xl font-headline font-bold tracking-tight">Brand DNA Discovery</h2>
          <p className="text-muted-foreground text-lg">The agent will visit your digital properties to extract your identity automatically.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-10">
        {/* Source Inputs */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-muted/30 p-8 border-b">
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Discovery Sources
              </CardTitle>
              <CardDescription>Enter your URLs. The agent will crawl these for branding data.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-3">
                <Label htmlFor="website" className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <Globe className="w-4 h-4" /> Website URL
                </Label>
                <Input 
                  id="website" 
                  placeholder="https://www.yourbrand.com" 
                  className="h-14 rounded-2xl focus-visible:ring-primary border-muted"
                  value={form.websiteUrl}
                  onChange={(e) => setForm({...form, websiteUrl: e.target.value})}
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="linkedin" className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <Linkedin className="w-4 h-4" /> LinkedIn Page
                </Label>
                <Input 
                  id="linkedin" 
                  placeholder="https://linkedin.com/company/yourbrand" 
                  className="h-14 rounded-2xl focus-visible:ring-primary border-muted"
                  value={form.linkedInUrl}
                  onChange={(e) => setForm({...form, linkedInUrl: e.target.value})}
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="instagram" className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <Instagram className="w-4 h-4" /> Instagram Handle
                </Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                  <Input 
                    id="instagram" 
                    placeholder="yourbrand" 
                    className="h-14 pl-10 rounded-2xl focus-visible:ring-primary border-muted"
                    value={form.instagramHandle}
                    onChange={(e) => setForm({...form, instagramHandle: e.target.value})}
                  />
                </div>
              </div>

              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
                className="w-full h-16 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/30 transition-all active:scale-95"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                    Agent is Crawling...
                  </>
                ) : (
                  <>
                    Start Auto-Discovery <Sparkles className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 bg-yellow-400/20 rounded-3xl border-2 border-red-500/50 flex gap-4 backdrop-blur-sm">
             <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center shrink-0 shadow-lg shadow-red-500/20">
               <AlertTriangle className="w-5 h-5 text-white" />
             </div>
             <p className="text-sm text-red-800 leading-relaxed font-medium">
               <strong className="text-red-900 block mb-1">Important Integration Note:</strong> 
               The agent uses integration credentials when available to access protected profile data for deeper analysis.
             </p>
          </div>
        </div>

        {/* Results / Identity Display */}
        <div className="lg:col-span-3">
          <Card className="border-none shadow-xl bg-white h-full rounded-3xl overflow-hidden flex flex-col">
            <CardHeader className="border-b bg-primary/5 p-8 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Palette className="w-6 h-6 text-primary" />
                  Inferred Identity
                </CardTitle>
                <CardDescription>Live profile generated from your sources.</CardDescription>
              </div>
              {result && (
                 <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full">
                    <CheckCircle className="w-4 h-4 text-accent" />
                    <span className="text-xs font-bold text-accent uppercase">Synced</span>
                 </div>
              )}
            </CardHeader>
            <CardContent className="p-0 flex-1">
              {!result ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center p-12 space-y-6">
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center animate-pulse">
                    <Palette className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <div className="space-y-2 max-w-sm">
                    <p className="text-xl font-bold text-muted-foreground">Identity Pending</p>
                    <p className="text-muted-foreground">Provide sources on the left to activate your agent's brand awareness.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y h-full">
                  <div className="p-8 space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">
                          {result.companyName.charAt(0)}
                       </div>
                       <div>
                          <h3 className="text-2xl font-bold">{result.companyName}</h3>
                          <p className="text-sm text-muted-foreground">Detected Brand</p>
                       </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 divide-x">
                    <div className="p-8 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Info className="w-3 h-3" /> Mission & Description
                      </h4>
                      <p className="text-sm leading-relaxed text-muted-foreground italic">
                        "{result.companyDescription}"
                      </p>
                    </div>
                    <div className="p-8 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Target className="w-3 h-3" /> Target Audience
                      </h4>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {result.targetAudience}
                      </p>
                    </div>
                  </div>

                  <div className="p-8 space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> Brand Voice
                      </h4>
                      <div className="bg-muted/30 p-5 rounded-2xl border border-dashed">
                        <p className="text-sm leading-relaxed">{result.brandVoice}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Palette className="w-3 h-3" /> Visual DNA & Logo Analysis
                      </h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/20 rounded-xl space-y-2">
                           <p className="text-[10px] font-bold text-muted-foreground uppercase">Atmosphere</p>
                           <p className="text-xs leading-tight">{result.visualIdentity}</p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-xl space-y-2">
                           <p className="text-[10px] font-bold text-muted-foreground uppercase">Logo Insights</p>
                           <p className="text-xs leading-tight">{result.logoAnalysis}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
