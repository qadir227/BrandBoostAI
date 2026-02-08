"use client";

import { useState } from 'react';
import { generatePostVariations, GeneratePostVariationsOutput } from '@/ai/flows/generate-post-variations';
import { improvePost } from '@/ai/flows/iterative-post-improvement';
import { selfFeedbackLoop } from '@/ai/flows/self-feedback-loop';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Sparkles, 
  Instagram, 
  Linkedin, 
  Loader2, 
  CheckCircle2, 
  RefreshCcw, 
  MessageSquare,
  Image as ImageIcon,
  Edit3,
  Globe,
  X
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CreatePage() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [step, setStep] = useState(1); // 1: Form, 2: Variations
  
  const [variation, setVariation] = useState<GeneratePostVariationsOutput | null>(null);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    postIntent: '',
    platform: 'Both',
    constraints: '',
    ragElements: '',
  });

  async function handleGenerate() {
    if (!form.postIntent) {
      toast({ title: "Intent required", description: "Please enter what you want to post about.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    try {
      // Step 1: Initial variation
      const rawVariation = await generatePostVariations({
        ...form as any,
        brandVoice: 'Dynamic, professional but approachable, uses modern tech lingo, energetic emojis.',
        visualIdentityCues: 'Vibrant blue accents, clean white backgrounds, high-quality professional photography with tech overlays.'
      });

      // Step 2: Agentic Self-Feedback Loop
      const feedbackRes = await selfFeedbackLoop({
        postText: rawVariation.caption,
        backgroundImageDataUri: '', // Descriptions only for now
        brandVoice: 'Dynamic, professional but approachable',
        brandVisuals: 'Vibrant blue accents',
        platform: (rawVariation.platform.includes('Instagram') ? 'Instagram' : 'LinkedIn') as any
      });

      setVariation({
        ...rawVariation,
        caption: feedbackRes.improvedPostText
      });
      setStep(2);
      toast({ title: "Post Ready", description: "Our agent has reviewed and improved your post for all platforms." });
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
      const result = await improvePost({
        basePost: variation.caption,
        userEdits: feedback
      });
      
      setVariation({
        ...variation,
        caption: result.improvedPost
      });
      
      setFeedback('');
      toast({ title: "Post Improved", description: "AI has applied your feedback to the selection." });
    } catch (error) {
      toast({ title: "Improvement Failed", variant: "destructive" });
    } finally {
      setIsImproving(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      {/* Stepper Header */}
      <div className="flex items-center justify-center gap-10 mb-12">
        <div className={cn(
          "flex items-center gap-2 transition-all",
          step === 1 ? "text-primary scale-110 font-bold" : "text-muted-foreground opacity-50"
        )}>
          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2", step === 1 ? "border-primary bg-primary/10" : "border-muted-foreground")}>1</div>
          <span>Define Intent</span>
        </div>
        <div className="w-12 h-px bg-border" />
        <div className={cn(
          "flex items-center gap-2 transition-all",
          step === 2 ? "text-primary scale-110 font-bold" : "text-muted-foreground opacity-50"
        )}>
          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2", step === 2 ? "border-primary bg-primary/10" : "border-muted-foreground")}>2</div>
          <span>Review & Refine</span>
        </div>
      </div>

      {step === 1 ? (
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-xl bg-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
              <CardTitle className="text-2xl font-headline font-bold">What's on the schedule?</CardTitle>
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
                  <Label className="text-sm font-semibold text-muted-foreground">Context/RAG Elements</Label>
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
                  <>
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    Agent is Thinking...
                  </>
                ) : (
                  <>Generate Brand-Aware Post <Sparkles className="ml-2 w-5 h-5" /></>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold">Final Variation</h2>
            <Button variant="outline" onClick={() => setStep(1)} className="rounded-full">
              <RefreshCcw className="w-4 h-4 mr-2" /> Start Over
            </Button>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 items-start">
            {variation && (
              <Card className="border-none shadow-2xl rounded-3xl overflow-hidden bg-white">
                <div className="aspect-square bg-muted relative group">
                  <img 
                    src={`https://picsum.photos/seed/${variation.textOverlay.length}/800/800`} 
                    alt="Background Preview" 
                    className="w-full h-full object-cover transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-8 text-center">
                    <p className="text-white font-headline font-bold text-3xl leading-tight drop-shadow-xl">
                      {variation.textOverlay}
                    </p>
                  </div>
                  <div className="absolute top-6 right-6 px-4 py-2 bg-white/95 backdrop-blur rounded-full text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2 shadow-lg">
                    <Globe className="w-4 h-4" />
                    {variation.platform}
                  </div>
                </div>
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-2 text-accent">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">AI Reviewed & Optimized</span>
                  </div>
                  <p className="text-lg text-muted-foreground italic leading-relaxed">
                    "{variation.caption}"
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="space-y-6">
              <Card className="shadow-xl border-primary/20 rounded-3xl bg-white overflow-hidden">
                <CardHeader className="py-6 border-b bg-primary/5">
                  <CardTitle className="text-xl font-headline">Refine with Agent</CardTitle>
                  <CardDescription>Suggest iterative improvements to this singular post.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Iterative Feedback</Label>
                    <Textarea 
                      placeholder="e.g. Make the caption shorter and more punchy. Use more energetic emojis." 
                      className="min-h-[120px] rounded-2xl border-primary/10 focus-visible:ring-primary text-md"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleImprove} 
                    disabled={isImproving || !feedback}
                    className="w-full h-14 rounded-2xl font-bold shadow-lg shadow-primary/20"
                  >
                    {isImproving ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                      <RefreshCcw className="w-5 h-5 mr-2" />
                    )}
                    Apply Feedback
                  </Button>
                </CardContent>
                <CardFooter className="py-6 bg-muted/10 border-t flex flex-col gap-3">
                   <Button variant="outline" className="w-full rounded-xl h-12">
                     <ImageIcon className="w-4 h-4 mr-2" /> Swap Background Image
                   </Button>
                   <Button className="w-full rounded-xl h-12 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20">
                     <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Export to Library
                   </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
