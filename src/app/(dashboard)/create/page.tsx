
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
  Edit3
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CreatePage() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [step, setStep] = useState(1); // 1: Form, 2: Variations
  
  const [variations, setVariations] = useState<GeneratePostVariationsOutput>([]);
  const [selectedVariationIndex, setSelectedVariationIndex] = useState<number | null>(null);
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
      // Step 1: Initial variations
      const rawVariations = await generatePostVariations({
        ...form as any,
        brandVoice: 'Dynamic, professional but approachable, uses modern tech lingo, energetic emojis.',
        visualIdentityCues: 'Vibrant blue accents, clean white backgrounds, high-quality professional photography with tech overlays.'
      });

      // Step 2: Agentic Self-Feedback Loop for the first couple of variations
      // To simulate agentic behavior without making the user wait forever, we process the variations
      const improvedVariations = await Promise.all(
        rawVariations.map(async (v) => {
          const feedbackRes = await selfFeedbackLoop({
            postText: v.caption,
            backgroundImageDataUri: '', // Descriptions only for now
            brandVoice: 'Dynamic, professional but approachable',
            brandVisuals: 'Vibrant blue accents',
            platform: v.platform
          });
          return {
            ...v,
            caption: feedbackRes.improvedPostText
          };
        })
      );

      setVariations(improvedVariations);
      setStep(2);
      toast({ title: "Posts Ready", description: "Our agent has reviewed and improved your posts." });
    } catch (error) {
      toast({ title: "Generation Failed", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleImprove() {
    if (selectedVariationIndex === null || !feedback) return;
    
    setIsImproving(true);
    try {
      const selected = variations[selectedVariationIndex];
      const result = await improvePost({
        basePost: selected.caption,
        userEdits: feedback
      });
      
      const newVariations = [...variations];
      newVariations[selectedVariationIndex] = {
        ...selected,
        caption: result.improvedPost
      };
      
      setVariations(newVariations);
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
                    Agent is Thinking... (3 Cycles)
                  </>
                ) : (
                  <>Generate Brand-Aware Posts <Sparkles className="ml-2 w-5 h-5" /></>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      ) : (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold">Suggested Variations</h2>
            <Button variant="outline" onClick={() => setStep(1)} className="rounded-full">
              <RefreshCcw className="w-4 h-4 mr-2" /> Start Over
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {variations.map((v, idx) => (
              <Card 
                key={idx} 
                onClick={() => setSelectedVariationIndex(idx)}
                className={cn(
                  "cursor-pointer border-2 transition-all hover:shadow-xl rounded-3xl overflow-hidden",
                  selectedVariationIndex === idx ? "border-primary ring-4 ring-primary/10" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted relative group">
                  <img 
                    src={`https://picsum.photos/seed/${idx + 10}/600/600`} 
                    alt="Background Preview" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-6 text-center">
                    <p className="text-white font-headline font-bold text-2xl leading-tight drop-shadow-lg">
                      {v.textOverlay}
                    </p>
                  </div>
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5 shadow-sm">
                    {v.platform === 'Instagram' ? <Instagram className="w-3 h-3" /> : <Linkedin className="w-3 h-3" />}
                    {v.platform}
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-sm line-clamp-4 text-muted-foreground italic leading-relaxed">
                    "{v.caption}"
                  </p>
                </CardContent>
                <CardFooter className="p-4 bg-muted/20 border-t flex justify-between items-center">
                  <div className="flex gap-1 text-accent">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">AI Reviewed</span>
                  </div>
                  {selectedVariationIndex === idx && <CheckCircle2 className="text-primary w-6 h-6 fill-primary-foreground" />}
                </CardFooter>
              </Card>
            ))}
          </div>

          {selectedVariationIndex !== null && (
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-3xl px-6 z-50">
              <Card className="shadow-2xl border-primary/30 rounded-3xl bg-white overflow-hidden animate-in zoom-in duration-300">
                <CardHeader className="py-4 border-b bg-primary/5 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-headline">Refine Selection</CardTitle>
                    <CardDescription>Iteratively improve this post with the agent.</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedVariationIndex(null)}>
                    <X className="w-5 h-5" />
                  </Button>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground uppercase">Iterative Edit Request</Label>
                      <div className="relative">
                        <Input 
                          placeholder="e.g. Make the tone more excited and mention 'Team Hack-Nation'." 
                          className="h-14 pr-12 rounded-2xl border-primary/20"
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                        />
                        <Button 
                          onClick={handleImprove} 
                          disabled={isImproving || !feedback}
                          size="icon" 
                          className="absolute right-2 top-2 rounded-xl h-10 w-10 shadow-lg shadow-primary/20"
                        >
                          {isImproving ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="py-4 bg-muted/10 flex justify-between gap-4">
                   <Button variant="outline" className="flex-1 rounded-xl h-12">
                     <ImageIcon className="w-4 h-4 mr-2" /> Swap Image
                   </Button>
                   <Button className="flex-1 rounded-xl h-12 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20">
                     <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Export
                   </Button>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { X } from 'lucide-react';
