'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { GeneratedPost } from '@/types/supabase';
import { PostCard } from '@/components/posts/post-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  PlusCircle, 
  Loader2, 
  Library,
  SlidersHorizontal
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type FilterStatus = 'all' | 'draft' | 'published';
type FilterPlatform = 'all' | 'LinkedIn' | 'Instagram' | 'Both';

export default function LibraryPage() {
  const supabase = createClient();
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [platformFilter, setPlatformFilter] = useState<FilterPlatform>('all');

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }

    let query = supabase
      .from('generated_posts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    if (platformFilter !== 'all') query = query.eq('platform', platformFilter);

    const { data } = await query;
    setPosts(data || []);
    setIsLoading(false);
  }, [statusFilter, platformFilter]);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const filtered = posts.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.caption?.toLowerCase().includes(q) ||
      p.post_intent?.toLowerCase().includes(q) ||
      p.text_overlay?.toLowerCase().includes(q)
    );
  });

  function handleDelete(id: string) {
    setPosts(prev => prev.filter(p => p.id !== id));
  }

  function handleStatusChange(id: string, status: 'draft' | 'published') {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  }

  const draftsCount = posts.filter(p => p.status === 'draft').length;
  const publishedCount = posts.filter(p => p.status === 'published').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Content Library</h2>
          <p className="text-muted-foreground mt-1">All your brand-aware generated content in one place.</p>
        </div>
        <Button asChild className="rounded-xl shadow-lg shadow-primary/20">
          <Link href="/create">
            <PlusCircle className="w-4 h-4 mr-2" /> Create New Post
          </Link>
        </Button>
      </div>

      {/* Stats row */}
      <div className="flex gap-4 flex-wrap">
        <div className="bg-white rounded-2xl border px-5 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Library className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Posts</p>
            <p className="font-bold text-lg">{posts.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border px-5 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
            <span className="text-accent text-xs font-bold">✓</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Published</p>
            <p className="font-bold text-lg">{publishedCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border px-5 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
            <span className="text-muted-foreground text-xs font-bold">~</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Drafts</p>
            <p className="font-bold text-lg">{draftsCount}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            className="pl-10 rounded-xl h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          {(['all', 'draft', 'published'] as FilterStatus[]).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all',
                statusFilter === s
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border text-muted-foreground hover:border-primary hover:text-primary'
              )}
            >
              {s}
            </button>
          ))}
          <div className="w-px h-4 bg-border mx-1" />
          {(['all', 'LinkedIn', 'Instagram', 'Both'] as FilterPlatform[]).map(p => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all',
                platformFilter === p
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border text-muted-foreground hover:border-primary hover:text-primary'
              )}
            >
              {p === 'all' ? 'All Platforms' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <Library className="w-9 h-9 text-muted-foreground" />
          </div>
          <div>
            <p className="text-xl font-bold text-muted-foreground">
              {posts.length === 0 ? 'Your library is empty' : 'No posts match your filters'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {posts.length === 0
                ? 'Generate your first brand-aware post to get started.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </div>
          {posts.length === 0 && (
            <Button asChild className="rounded-xl mt-2">
              <Link href="/create"><PlusCircle className="w-4 h-4 mr-2" /> Create First Post</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
