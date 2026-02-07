
"use client";

import { useState } from 'react';
import { analyzeBrandVoice, BrandVoiceAnalysisOutput } from '@/ai/flows/brand-voice-analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Palette, Globe, Instagram, FileText, Loader2, CheckCircle, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function BrandPage() {
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<BrandVoiceAnalysisOutput | null>(null);

  const [form, setForm] = useState({
    websiteContent: '',
    socialMediaPosts: '',
    brandGuidelines: ''
  });

  async function handleAnalyze() {
    if (!form.websiteContent && !form.socialMediaPosts) {
      toast({
        title: "Missing Information",
        description: "Please provide at least a website URL/content or existing social media posts.",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeBrandVoice({
        websiteContent: form.websiteContent,
        socialMediaPosts: form.socialMediaPosts,
        brandGuidelines: form.brandGuidelines
      });
      setResult(analysis);
      toast({
        title: "Analysis Complete",
        description: "Your Brand DNA has been extracted and updated."
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "There was an error processing your brand data.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-3xl font-headline font-bold">Brand DNA Extraction</h2>
          <p className="text-muted-foreground">Allow the agent to infer your voice and design characteristics.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Knowledge Sources
              </CardTitle>
              <CardDescription>The more data you provide, the better the AI can mimic your brand.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" /> Website Content
                </Label>
                <Textarea 
                  id="website" 
                  placeholder="Paste text from your homepage, about page, or mission statement..." 
                  className="min-h-[120px] rounded-xl focus-visible:ring-primary"
                  value={form.websiteContent}
                  onChange={(e) => setForm({...form, websiteContent: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="social" className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-muted-foreground" /> Existing Posts
                </Label>
                <Textarea 
                  id="social" 
                  placeholder="Paste 3-5 existing captions from LinkedIn or Instagram to capture your tone..." 
                  className="min-h-[120px] rounded-xl focus-visible:ring-primary"
                  value={form.socialMediaPosts}
                  onChange={(e) => setForm({...form, socialMediaPosts: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="guidelines" className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" /> Brand Guidelines (Optional)
                </Label>
                <Textarea 
                  id="guidelines" 
                  placeholder="Colors, fonts, core values, or forbidden words..." 
                  className="min-h-[100px] rounded-xl focus-visible:ring-primary"
                  value={form.brandGuidelines}
                  onChange={(e) => setForm({...form, brandGuidelines: e.target.value})}
                />
              </div>

              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
                className="w-full h-12 rounded-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing Assets...
                  </>
                ) : (
                  <>Update Brand Profile</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results / Profile */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white h-full">
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                Inferred Identity
              </CardTitle>
              <CardDescription>How the agent perceives your brand.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {!result ? (
                <div className="p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                    <Palette className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-semibold text-muted-foreground">No Profile Active</p>
                    <p className="text-sm text-muted-foreground px-12">Submit your sources on the left to activate your agent's brand awareness.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  <div className="p-6 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-accent" /> Brand Voice
                    </h4>
                    <p className="text-sm leading-relaxed">{result.brandVoice}</p>
                  </div>
                  <div className="p-6 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-accent" /> Visual Identity
                    </h4>
                    <p className="text-sm leading-relaxed">{result.visualIdentity}</p>
                  </div>
                  <div className="p-6 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-accent" /> Messaging Patterns
                    </h4>
                    <p className="text-sm leading-relaxed">{result.messagingPatterns}</p>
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
