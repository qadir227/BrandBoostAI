"use client";

import { useState, useEffect } from 'react';
import { generatePostVariations, GeneratePostVariationsOutput } from '@/ai/flows/generate-post-variations';
import { improvePost } from '@/ai/flows/iterative-post-improvement';
import { selfFeedbackLoop } from '@/ai/flows/self-feedback-loop';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Sparkles, 
  Instagram, 
  Linkedin, 
  Loader2, 
  CheckCircle2, 
  RefreshCcw, 
  Globe,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  Send,
  Save,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { BrandProfile } from '@/types/supabase';
import Link from 'next/link';

const DEFAULT_BRAND_VOICE = 'Dynamic, professional but approachable, uses modern tech lingo, energetic emojis.';
const DEFAULT_VISUAL_IDENTITY = 'Vibrant blue accents, clean white backgrounds, high-quality professional photography with tech overlays.';

export default function CreatePage() {
  const { toast } = useToast();
  const supabase = createClient();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [step, setStep] = useState(1);
  
  const [variation, setVariation] = useState<GeneratePostVariationsOutput | null>(null);
  const [savedPostId, setSavedPostId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null);
  const [isBrandLoading, setIsBrandLoading] = useState(true);

  const [form, setForm] = useState({
    postIntent: '',
    platform: 'Both',
    constraints: '',
    ragElements: '',
  });

  // Load brand profile
  useEffect(() => {
    async function loadBrand() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsBrandLoading(false); return; }
      const { data } = await supabase
        .from('brand_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();
      setBrandProfile(data);
      setIsBrandLoading(false);
    }
    loadBrand();
  }, []);

  async function handleGenerate() {
    if (!form.postIntent) {
      toast({ title: "Intent required", description: "Please enter what you want to post about.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setSavedPostId(null);
    try {
      const brandVoice = brandProfile?.brand_voice || DEFAULT_BRAND_VOICE;
      const visualIdentityCues = brandProfile?.visual_identity || DEFAULT_VISUAL_IDENTITY;

      const rawVariation = await generatePostVariations({
        ...form as any,
        brandVoice,
        visualIdentityCues,
      });

      const feedbackRes = await selfFeedbackLoop({
        postText: rawVariation.caption,
        backgroundImageDataUri: '',
        brandVoice,
        brandVisuals: visualIdentityCues,
        platform: (rawVariation.platform.includes('Instagram') ? 'Instagram' : 'LinkedIn') as any
      });

      setVariation({ ...rawVariation, caption: feedbackRes.improvedPostText });
      setStep(2);
      toast({ title: "Post Ready ✨", description: "Agent reviewed and improved your post — 3 quality loops complete." });
    } catch (error) {
      console.error(error);
      toast({ title: "Generation Failed", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleImprove() {
    if (!variation || !feedback) return;
    setIsImproving(true);
    try {
      const result = await improvePost({ basePost: variation.caption, userEdits: feedback });
      setVariation({ ...variation, caption: result.improvedPost });
      setFeedback('');
      // Also update in DB if already saved
      if (savedPostId) {
        await supabase.from('generated_posts').update({ caption: result.improvedPost }).eq('id', savedPostId);
      }
      toast({ title: "Post Improved", description: "AI has applied your feedback." });
    } catch {
      toast({ title: "Improvement Failed", variant: "destructive" });
    } finally {
      setIsImproving(false);
    }
  }

  async function handleSaveDraft() {
    if (!variation) return;
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const payload = {
        user_id: user.id,
        brand_profile_id: brandProfile?.id || null,
        post_intent: form.postIntent,
        platform: form.platform,
        caption: variation.caption,
        text_overlay: variation.textOverlay,
        background_image_description: variation.backgroundImage,
        status: 'draft' as const,
      };

      if (savedPostId) {
        await supabase.from('generated_posts').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', savedPostId);
        toast({ title: "Draft Updated", description: "Your changes are saved." });
      } else {
        const { data, error } = await supabase.from('generated_posts').insert(payload).select().single();
        if (error) throw error;
        setSavedPostId(data.id);
        toast({ title: "Saved as Draft", description: "Find it in your Content Library." });
      }
    } catch (err: any) {
      toast({ title: "Save Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    if (!variation) return;
    setIsPublishing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (savedPostId) {
        await supabase.from('generated_posts')
          .update({ status: 'published', updated_at: new Date().toISOString() })
          .eq('id', savedPostId);
      } else {
        const { data, error } = await supabase.from('generated_posts').insert({
          user_id: user.id,
          brand_profile_id: brandProfile?.id || null,
          post_intent: form.postIntent,
          platform: form.platform,
          caption: variation.caption,
          text_overlay: variation.textOverlay,
          background_image_description: variation.backgroundImage,
          status: 'published',
        }).select().single();
        if (error) throw error;
        setSavedPostId(data.id);
      }

      toast({
        title: "Published Successfully! 🎉",
        description: `Your content is saved as published in the Content Library.`,
      });
      
      setTimeout(() => { setStep(1); setVariation(null); setSavedPostId(null); }, 1000);
    } catch (err: any) {
      toast({ title: "Publish Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      {/* Stepper Header */}
      <div className="flex items-center justify-center gap-10 mb-12">
        <div className={cn("flex items-center gap-2 transition-all", step === 1 ? "text-primary scale-110 font-bold" : "text-muted-foreground opacity-50")}>
          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2", step === 1 ? "border-primary bg-primary/10" : "border-muted-foreground")}>1</div>
          <span>Define Intent</span>
        </div>
        <div className="w-12 h-px bg-border" />
        <div className={cn("flex items-center gap-2 transition-all", step === 2 ? "text-primary scale-110 font-bold" : "text-muted-foreground opacity-50")}>
          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2", step === 2 ? "border-primary bg-primary/10" : "border-muted-foreground")}>2</div>
          <span>Review & Refine</span>
        </div>
      </div>

      {step === 1 ? (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Brand profile status banner */}
          {!isBrandLoading && (
            brandProfile ? (
              <div className="flex items-center gap-3 px-5 py-3 bg-accent/10 rounded-2xl border border-accent/20">
                <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" />
                <p className="text-sm font-medium text-accent">
                  Using brand DNA: <strong>{brandProfile.name}</strong>
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 px-5 py-3 bg-amber-50 rounded-2xl border border-amber-200">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <p className="text-sm font-medium text-amber-700">
                  No brand profile found. <Link href="/brand" className="underline font-bold">Set up Brand DNA</Link> for best results.
                </p>
              </div>
            )
          )}

          <Card className="border-none shadow-xl bg-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
              <CardTitle className="text-2xl font-headline font-bold">What&apos;s on the schedule?</CardTitle>
              <CardDescription>Tell the agent what you want to announce or promote.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Post Intent</Label>
                <Textarea 
                  placeholder="e.g. Announce our upcoming hackathon themed around the Olympics. Emphasize teamwork and innovation." 
                  className="min-h-[100px] rounded-xl text-lg focus-visible:ring-primary border-muted"
                  value={form.postIntent}
                  onChange={(e) => setForm({...form, postIntent: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-muted-foreground">Platform</Label>
                  <Select onValueChange={(val) => setForm({...form, platform: val})} defaultValue="Both">
                    <SelectTrigger className="rounded-xl h-12">
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Both">Both Platforms</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-muted-foreground">Context / RAG Elements</Label>
                  <Input 
                    placeholder="Speaker names, Prizes, Dates..." 
                    className="rounded-xl h-12"
                    value={form.ragElements}
                    onChange={(e) => setForm({...form, ragElements: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-muted-foreground">Constraints (Optional)</Label>
                <Input 
                  placeholder="e.g. Mention 2024 specifically, use 'Let's go' as CTA." 
                  className="rounded-xl h-12"
                  value={form.constraints}
                  onChange={(e) => setForm({...form, constraints: e.target.value})}
                />
              </div>
            </CardContent>
            <CardFooter className="p-8 bg-muted/20">
              <Button 
                onClick={handleGenerate} 
                disabled={isGenerating}
                className="w-full h-14 rounded-full text-lg font-bold shadow-xl shadow-primary/20"
              >
                {isGenerating ? (
                  <><Loader2 className="mr-2 h-6 w-6 animate-spin" /> Agent is Thinking...</>
                ) : (
                  <>Generate Brand-Aware Post <Sparkles className="ml-2 w-5 h-5" /></>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold">Feed Preview</h2>
            <Button variant="outline" onClick={() => { setStep(1); setSavedPostId(null); }} className="rounded-full">
              <RefreshCcw className="w-4 h-4 mr-2" /> Start Over
            </Button>
          </div>

          <div className="grid lg:grid-cols-5 gap-10 items-start">
            {/* Social Post Preview */}
            <div className="lg:col-span-3">
              {variation && (
                <div className="bg-white border shadow-2xl rounded-2xl overflow-hidden">
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 border">
                        <AvatarImage src="https://picsum.photos/seed/brand/200" />
                        <AvatarFallback>BB</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-bold flex items-center gap-1.5">
                          {brandProfile?.name || 'BrandBoost AI'}
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary fill-primary/10" />
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          Sponsored • <Globe className="w-3 h-3" />
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <MoreHorizontal className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="px-4 pb-3">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{variation.caption}</p>
                  </div>

                  <div className="aspect-square bg-muted relative group">
                    <img 
                      src={`https://picsum.photos/seed/${variation.textOverlay.length + 42}/800/800`} 
                      alt="Background Preview" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end justify-center p-8 text-center">
                      <p className="text-white font-headline font-bold text-3xl leading-tight drop-shadow-xl">
                        {variation.textOverlay}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Heart className="w-6 h-6 hover:text-red-500 cursor-pointer transition-colors" />
                        <MessageCircle className="w-6 h-6 hover:text-primary cursor-pointer transition-colors" />
                        <Share2 className="w-6 h-6 hover:text-primary cursor-pointer transition-colors" />
                      </div>
                      <Bookmark className="w-6 h-6 hover:text-primary cursor-pointer transition-colors" />
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {[1, 2, 3].map((i) => (
                            <Avatar key={i} className="w-5 h-5 border-2 border-white">
                              <AvatarImage src={`https://picsum.photos/seed/${i + 50}/100`} />
                            </Avatar>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground font-medium">
                          Liked by <span className="text-foreground font-bold">jordan_ai</span> and <span className="text-foreground font-bold">1,204 others</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-accent">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-tighter">AI Reviewed</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Iteration Controls */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-xl border-primary/20 rounded-3xl bg-white overflow-hidden">
                <CardHeader className="py-6 border-b bg-primary/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl font-headline">Refine with Agent</CardTitle>
                      <CardDescription>Iterate based on wall appearance.</CardDescription>
                    </div>
                    <div className="p-2 bg-white rounded-xl shadow-sm">
                      {form.platform === 'Both' ? <Globe className="w-5 h-5 text-primary" /> : 
                       form.platform === 'Instagram' ? <Instagram className="w-5 h-5 text-pink-500" /> : 
                       <Linkedin className="w-5 h-5 text-blue-600" />}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Iterative Feedback</Label>
                    <Textarea 
                      placeholder="e.g. Make the text overlay more readable. Use more professional hashtags." 
                      className="min-h-[120px] rounded-2xl border-primary/10 focus-visible:ring-primary text-md"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleImprove} 
                    disabled={isImproving || !feedback}
                    className="w-full h-12 rounded-2xl font-bold shadow-lg shadow-primary/20"
                  >
                    {isImproving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <RefreshCcw className="w-5 h-5 mr-2" />}
                    Improve Selection
                  </Button>
                </CardContent>
                <CardFooter className="py-6 bg-muted/10 border-t flex flex-col gap-3">
                  <Button 
                    onClick={handlePublish}
                    disabled={isPublishing || isSaving}
                    className="w-full rounded-xl h-12 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20 font-bold"
                  >
                    {isPublishing ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Publishing...</>
                    ) : (
                      <><Send className="w-4 h-4 mr-2" /> Save & Publish</>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl h-12 font-semibold"
                    onClick={handleSaveDraft}
                    disabled={isSaving || isPublishing}
                  >
                    {isSaving ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="w-4 h-4 mr-2" /> {savedPostId ? 'Update Draft' : 'Save as Draft'}</>
                    )}
                  </Button>
                  {savedPostId && (
                    <p className="text-xs text-center text-muted-foreground">
                      ✓ Saved to library · <Link href="/library" className="text-primary underline">View Library</Link>
                    </p>
                  )}
                </CardFooter>
              </Card>

              <div className="p-6 bg-primary/5 rounded-3xl border border-dashed border-primary/30">
                <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Platform Context</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Posts are saved to your Content Library. LinkedIn and Instagram specific styling is applied during final export.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
