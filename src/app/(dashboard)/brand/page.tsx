"use client";

import { useState, useEffect } from 'react';
import { analyzeBrandVoice, BrandVoiceAnalysisOutput } from '@/ai/flows/brand-voice-analysis';
import { createClient } from '@/lib/supabase/client';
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
  Save,
  RefreshCcw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { BrandProfile } from '@/types/supabase';

export default function BrandPage() {
  const { toast } = useToast();
  const supabase = createClient();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [result, setResult] = useState<BrandVoiceAnalysisOutput | null>(null);
  const [savedProfile, setSavedProfile] = useState<BrandProfile | null>(null);
  const [brandName, setBrandName] = useState('My Brand');

  const [form, setForm] = useState({
    websiteUrl: '',
    linkedInUrl: '',
    instagramHandle: ''
  });

  // Load existing brand profile on mount
  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsLoadingProfile(false); return; }

      const { data } = await supabase
        .from('brand_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setSavedProfile(data);
        setBrandName(data.name);
        if (data.website_url) setForm(f => ({ ...f, websiteUrl: data.website_url! }));
        if (data.raw_analysis) {
          try {
            setResult(JSON.parse(data.raw_analysis));
          } catch {}
        }
      }
      setIsLoadingProfile(false);
    }
    loadProfile();
  }, []);

  async function handleAnalyze() {
    if (!form.websiteUrl && !form.linkedInUrl && !form.instagramHandle) {
      toast({
        title: "No Sources Provided",
        description: "Please provide at least one URL or social handle.",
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
      setBrandName(analysis.companyName || brandName);
      toast({
        title: "DNA Extraction Complete",
        description: `Successfully analyzed ${analysis.companyName}.`
      });
    } catch {
      toast({
        title: "Extraction Failed",
        description: "The agent encountered an error. Try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const payload = {
        user_id: user.id,
        name: brandName || result.companyName,
        website_url: form.websiteUrl || null,
        brand_voice: result.brandVoice,
        visual_identity: result.visualIdentity,
        messaging_patterns: result.companyDescription,
        raw_analysis: JSON.stringify(result),
        updated_at: new Date().toISOString(),
      };

      let savedData;
      if (savedProfile) {
        const { data, error } = await supabase
          .from('brand_profiles')
          .update(payload)
          .eq('id', savedProfile.id)
          .select()
          .single();
        if (error) throw error;
        savedData = data;
      } else {
        const { data, error } = await supabase
          .from('brand_profiles')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        savedData = data;
      }

      setSavedProfile(savedData);
      toast({ title: "Brand Profile Saved!", description: "Your brand DNA is now used for all post generation." });
    } catch (err: any) {
      toast({ title: "Save Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div className="space-y-2">
          <Badge variant="secondary" className="px-3 py-1 bg-primary/10 text-primary border-primary/20">
            Automated Discovery
          </Badge>
          <h2 className="text-4xl font-headline font-bold tracking-tight">Brand DNA Discovery</h2>
          <p className="text-muted-foreground text-lg">The agent visits your digital properties to extract your identity automatically.</p>
        </div>
        {savedProfile && (
          <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full border border-accent/20">
            <CheckCircle className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-accent uppercase">Profile Saved</span>
          </div>
        )}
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
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Brand Name</Label>
                <Input
                  placeholder="e.g. Hack-Nation"
                  className="h-12 rounded-xl focus-visible:ring-primary border-muted"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                />
              </div>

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
                className="w-full h-14 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/30 transition-all active:scale-95"
              >
                {isAnalyzing ? (
                  <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Agent is Crawling...</>
                ) : (
                  <>Start Auto-Discovery <Sparkles className="ml-2 w-5 h-5" /></>
                )}
              </Button>

              {result && (
                <Button 
                  onClick={handleSave}
                  disabled={isSaving}
                  variant="outline"
                  className="w-full h-12 rounded-2xl font-bold border-accent text-accent hover:bg-accent/10"
                >
                  {isSaving ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : savedProfile ? (
                    <><RefreshCcw className="mr-2 h-4 w-4" /> Update Brand Profile</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" /> Save Brand Profile</>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          <div className="p-5 bg-amber-50 rounded-3xl border border-amber-200 flex gap-4">
            <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <p className="text-sm text-amber-800 leading-relaxed">
              <strong className="block mb-1">Note:</strong>
              The agent uses AI to simulate brand discovery. For best results, provide a public website URL.
            </p>
          </div>
        </div>

        {/* Results Panel */}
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
                  <span className="text-xs font-bold text-accent uppercase">Analyzed</span>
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
                    <p className="text-muted-foreground">Provide sources on the left to activate your agent&apos;s brand awareness.</p>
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
                        &ldquo;{result.companyDescription}&rdquo;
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
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">Visual Identity</p>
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
