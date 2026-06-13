'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Clock, Instagram, Linkedin, Globe, TrendingUp, Sparkles, ArrowUpRight, Loader2, Library, CheckCircle2, Palette } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { GeneratedPost, BrandProfile } from '@/types/supabase';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const supabase = createClient();
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsLoading(false); return; }

      // Get user name
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();
      
      setUserName(profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'there');

      // Get posts
      const { data: postsData } = await supabase
        .from('generated_posts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
      setPosts(postsData || []);

      // Get brand profile
      const { data: brandData } = await supabase
        .from('brand_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();
      setBrandProfile(brandData);

      setIsLoading(false);
    }
    loadData();
  }, []);

  const totalPosts = posts.length;
  const publishedPosts = posts.filter(p => p.status === 'published').length;
  const draftPosts = posts.filter(p => p.status === 'draft').length;
  const recentPosts = posts.slice(0, 5);

  const stats = [
    { label: 'Total Generated', value: String(totalPosts), icon: Library, color: 'bg-primary/10 text-primary' },
    { label: 'Published', value: String(publishedPosts), icon: CheckCircle2, color: 'bg-accent/10 text-accent' },
    { label: 'Drafts', value: String(draftPosts), icon: TrendingUp, color: 'bg-amber-100 text-amber-600' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const firstNameDisplay = userName.split(' ')[0];

  return (
    <div className="space-y-10">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-headline font-bold tracking-tight">
            Welcome back, {firstNameDisplay} 👋
          </h2>
          <p className="text-muted-foreground">
            {brandProfile 
              ? `Brand DNA active: "${brandProfile.name}". Ready to generate content.`
              : 'Set up your Brand DNA to unlock personalised content generation.'}
          </p>
        </div>
        <Button asChild className="rounded-full px-6 shadow-lg hover:shadow-primary/25">
          <Link href="/create">
            <Plus className="w-5 h-5 mr-2" /> New Post
          </Link>
        </Button>
      </div>

      {/* Brand DNA prompt if missing */}
      {!brandProfile && (
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <Palette className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-bold">Set up your Brand DNA</p>
            <p className="text-sm text-muted-foreground">Extract your brand voice and visual identity to create on-brand content automatically.</p>
          </div>
          <Button asChild variant="outline" className="rounded-xl flex-shrink-0 border-primary text-primary hover:bg-primary/5">
            <Link href="/brand">Get Started</Link>
          </Button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                <p className="text-4xl font-headline font-bold mt-1">{stat.value}</p>
              </div>
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform", stat.color)}>
                <stat.icon className="w-7 h-7" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Recent Activity</CardTitle>
            <CardDescription>Latest posts generated by your BrandBoost AI agent.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">No posts yet</p>
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href="/create">Create your first post</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {recentPosts.map((post) => {
                  const PlatformIcon = post.platform === 'LinkedIn' ? Linkedin
                    : post.platform === 'Instagram' ? Instagram : Globe;
                  const iconBg = post.platform === 'Instagram' ? 'bg-pink-100 text-pink-600'
                    : post.platform === 'LinkedIn' ? 'bg-blue-100 text-blue-600'
                    : 'bg-primary/10 text-primary';

                  return (
                    <div key={post.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-muted/50 transition-colors group cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", iconBg)}>
                          <PlatformIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm line-clamp-1">{post.post_intent}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full",
                          post.status === 'published' 
                            ? "bg-accent/10 text-accent" 
                            : "bg-blue-100 text-blue-700"
                        )}>
                          {post.status}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {recentPosts.length > 0 && (
              <Button variant="link" asChild className="mt-4 text-primary px-4">
                <Link href="/library">View All in Library →</Link>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions / Info */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-gradient-to-br from-primary to-accent text-white relative overflow-hidden">
            <CardHeader className="relative z-10">
              <CardTitle className="font-headline text-lg">Quick Generate</CardTitle>
              <CardDescription className="text-white/80">
                {brandProfile 
                  ? `Using "${brandProfile.name}" brand voice.` 
                  : 'Start with default brand settings.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Button variant="secondary" asChild className="w-full font-bold text-primary rounded-xl">
                <Link href="/create"><Sparkles className="w-4 h-4 mr-2" /> Create New Post</Link>
              </Button>
            </CardContent>
            <Sparkles className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10" />
          </Card>
          
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full rounded-xl justify-start gap-2 text-sm">
                <Link href="/brand"><Palette className="w-4 h-4" /> {brandProfile ? 'Update Brand DNA' : 'Set Up Brand DNA'}</Link>
              </Button>
              <Button asChild variant="outline" className="w-full rounded-xl justify-start gap-2 text-sm">
                <Link href="/library"><Library className="w-4 h-4" /> View Content Library</Link>
              </Button>
              <Button asChild variant="outline" className="w-full rounded-xl justify-start gap-2 text-sm">
                <Link href="/integration"><Globe className="w-4 h-4" /> Manage Integrations</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
