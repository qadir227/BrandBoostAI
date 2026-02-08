
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Linkedin, Link2, ExternalLink, ShieldCheck, CheckCircle2, Loader2, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function IntegrationPage() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);

  const [form, setForm] = useState({
    redirectUrl: 'https://brandboost-ai.app/api/auth/callback/linkedin',
    clientId: '',
    clientSecret: ''
  });

  async function handleSave() {
    if (!form.clientId || !form.clientSecret) {
      toast({
        title: "Missing Information",
        description: "Please fill in both Client ID and Client Secret fields.",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    // Simulation of saving integration settings
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setIsConfigured(true);
    toast({
      title: "Integration Saved",
      description: "LinkedIn credentials have been updated successfully."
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
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-headline font-bold tracking-tight">External Integrations</h2>
        <p className="text-muted-foreground italic">Connect your brand's social presence for seamless publishing.</p>
      </div>

      <div className="grid gap-6">
        <Card className="border-none shadow-xl bg-white overflow-hidden rounded-3xl">
          <CardHeader className="bg-blue-600 p-8 text-white relative">
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center border border-white/30">
                <Linkedin className="w-8 h-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">LinkedIn for Developers</CardTitle>
                <CardDescription className="text-blue-100">Setup your API credentials to enable automated content posting.</CardDescription>
              </div>
            </div>
            <Linkedin className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10" />
          </CardHeader>
          
          <CardContent className="p-8 space-y-8">
            {/* Guide */}
            <div className="bg-muted/50 rounded-2xl p-6 border flex gap-4 items-start">
              <ShieldCheck className="w-6 h-6 text-primary mt-1" />
              <div className="space-y-2">
                <p className="text-sm font-semibold">How to connect?</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Go to the <a href="https://www.linkedin.com/developers/" target="_blank" className="text-primary font-bold underline inline-flex items-center gap-1">LinkedIn Developer Portal <ExternalLink className="w-3 h-3" /></a>, 
                  create a "Marketing Developer Platform" application, and enable the "Share on LinkedIn" and "Sign In with LinkedIn" products.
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
                <p className="text-[10px] text-muted-foreground italic">
                  This URL must be exactly matched in your LinkedIn App's "Authorized Redirect URLs" settings.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="clientId" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Client ID*</Label>
                  <Input 
                    id="clientId" 
                    placeholder="78...xxx" 
                    className="h-12 rounded-xl border-muted focus-visible:ring-primary"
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
                    className="h-12 rounded-xl border-muted focus-visible:ring-primary"
                    value={form.clientSecret}
                    onChange={(e) => setForm({...form, clientSecret: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="p-8 bg-muted/20 border-t flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConfigured && (
                <div className="flex items-center gap-1.5 text-accent font-bold text-xs uppercase tracking-tighter">
                  <CheckCircle2 className="w-4 h-4" /> Credentials Verified
                </div>
              )}
            </div>
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="rounded-full px-10 h-12 font-bold shadow-xl shadow-primary/20"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Storing Secrets...
                </>
              ) : (
                <>Save Integration</>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
