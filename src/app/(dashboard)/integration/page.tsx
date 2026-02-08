
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Linkedin, Instagram, Link2, ExternalLink, ShieldCheck, CheckCircle2, Loader2, Copy, Key } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function IntegrationPage() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);

  const [form, setForm] = useState({
    redirectUrl: 'https://brandboost-ai.app/api/auth/callback/linkedin',
    clientId: '',
    clientSecret: '',
    instagramAccessToken: ''
  });

  async function handleSave() {
    setIsSaving(true);
    // Simulation of saving integration settings
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setIsConfigured(true);
    toast({
      title: "Integrations Saved",
      description: "Social media credentials have been updated successfully."
    });
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(form.redirectUrl);
    toast({
      title: "Copied!",
      description: "OAuth Redirect URL copied to clipboard."
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-headline font-bold tracking-tight">External Integrations</h2>
        <p className="text-muted-foreground italic">Connect your brand's social presence for seamless publishing.</p>
      </div>

      <div className="grid gap-10">
        {/* LinkedIn Card */}
        <Card className="border-none shadow-xl bg-white overflow-hidden rounded-3xl">
          <CardHeader className="bg-blue-600 p-8 text-white relative">
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center border border-white/30">
                <Linkedin className="w-8 h-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">LinkedIn for Developers</CardTitle>
                <CardDescription className="text-blue-100">Setup your API credentials for automated LinkedIn posting.</CardDescription>
              </div>
            </div>
            <Linkedin className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10" />
          </CardHeader>
          
          <CardContent className="p-8 space-y-8">
            <div className="bg-muted/50 rounded-2xl p-6 border flex gap-4 items-start">
              <ShieldCheck className="w-6 h-6 text-primary mt-1" />
              <div className="space-y-2">
                <p className="text-sm font-semibold">How to connect?</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Go to the <a href="https://www.linkedin.com/developers/" target="_blank" className="text-primary font-bold underline inline-flex items-center gap-1">LinkedIn Developer Portal <ExternalLink className="w-3 h-3" /></a>, 
                  and enable the "Marketing Developer Platform" products.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">OAuth Redirect URL*</Label>
                <div className="relative group">
                  <Input 
                    value={form.redirectUrl} 
                    readOnly 
                    className="pr-24 font-mono text-xs h-12 rounded-xl bg-muted/30 border-dashed focus-visible:ring-0" 
                  />
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    onClick={copyToClipboard}
                    className="absolute right-1 top-1 h-10 rounded-lg px-4 gap-2 font-bold"
                  >
                    <Copy className="w-4 h-4" /> Copy
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="clientId" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Client ID*</Label>
                  <Input 
                    id="clientId" 
                    placeholder="78...xxx" 
                    className="h-12 rounded-xl"
                    value={form.clientId}
                    onChange={(e) => setForm({...form, clientId: e.target.value})}
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="clientSecret" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Client Secret*</Label>
                  <Input 
                    id="clientSecret" 
                    type="password"
                    placeholder="••••••••••••" 
                    className="h-12 rounded-xl"
                    value={form.clientSecret}
                    onChange={(e) => setForm({...form, clientSecret: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instagram Card */}
        <Card className="border-none shadow-xl bg-white overflow-hidden rounded-3xl">
          <CardHeader className="bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 p-8 text-white relative">
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center border border-white/30">
                <Instagram className="w-8 h-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">Instagram Graph API</CardTitle>
                <CardDescription className="text-white/80">Setup your Access Token for automated Instagram publishing.</CardDescription>
              </div>
            </div>
            <Instagram className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10" />
          </CardHeader>
          
          <CardContent className="p-8 space-y-8">
            <div className="bg-muted/50 rounded-2xl p-6 border flex gap-4 items-start">
              <Key className="w-6 h-6 text-accent mt-1" />
              <div className="space-y-2">
                <p className="text-sm font-semibold">Token Generation</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Use the <a href="https://developers.facebook.com/tools/explorer/" target="_blank" className="text-primary font-bold underline inline-flex items-center gap-1">Graph API Explorer <ExternalLink className="w-3 h-3" /></a> 
                  to generate a long-lived user access token with `instagram_basic` and `instagram_content_publish` permissions.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="instToken" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Instagram Access Token*</Label>
              <Input 
                id="instToken" 
                type="password"
                placeholder="EAAC...xxxx" 
                className="h-12 rounded-xl focus-visible:ring-accent"
                value={form.instagramAccessToken}
                onChange={(e) => setForm({...form, instagramAccessToken: e.target.value})}
              />
              <p className="text-[10px] text-muted-foreground italic">
                A long-lived Page Access Token is recommended for uninterrupted service.
              </p>
            </div>
          </CardContent>
          
          <CardFooter className="p-8 bg-muted/20 border-t flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConfigured && (
                <div className="flex items-center gap-1.5 text-accent font-bold text-xs uppercase tracking-tighter">
                  <CheckCircle2 className="w-4 h-4" /> Configured
                </div>
              )}
            </div>
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="rounded-full px-12 h-12 font-bold shadow-xl shadow-primary/20"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>Save All Integrations</>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
