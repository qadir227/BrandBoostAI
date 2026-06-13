'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { GeneratedPost } from '@/types/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal, 
  Linkedin, 
  Instagram, 
  Globe, 
  Trash2, 
  Copy, 
  CheckCircle2,
  Clock,
  Send
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface PostCardProps {
  post: GeneratedPost;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: 'draft' | 'published') => void;
}

export function PostCard({ post, onDelete, onStatusChange }: PostCardProps) {
  const { toast } = useToast();
  const supabase = createClient();
  const [isDeleting, setIsDeleting] = useState(false);

  const seed = (post.text_overlay?.length ?? 0) + post.id.charCodeAt(0);

  async function handleDelete() {
    setIsDeleting(true);
    const { error } = await supabase.from('generated_posts').delete().eq('id', post.id);
    if (error) {
      toast({ title: 'Delete failed', variant: 'destructive' });
    } else {
      onDelete(post.id);
      toast({ title: 'Post deleted' });
    }
    setIsDeleting(false);
  }

  async function handleToggleStatus() {
    const newStatus = post.status === 'draft' ? 'published' : 'draft';
    const { error } = await supabase
      .from('generated_posts')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', post.id);
    if (!error) {
      onStatusChange(post.id, newStatus);
      toast({ title: newStatus === 'published' ? 'Marked as published' : 'Moved back to drafts' });
    }
  }

  function handleCopyCaption() {
    if (post.caption) {
      navigator.clipboard.writeText(post.caption);
      toast({ title: 'Caption copied!', description: 'Paste it into your social media platform.' });
    }
  }

  const PlatformIcon = post.platform === 'LinkedIn' ? Linkedin 
    : post.platform === 'Instagram' ? Instagram : Globe;

  return (
    <div className="bg-white rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-all overflow-hidden group">
      {/* Image preview */}
      <div className="aspect-video relative overflow-hidden bg-muted">
        <img
          src={`https://picsum.photos/seed/${seed}/600/400`}
          alt="Post preview"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {post.text_overlay && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
            <p className="text-white font-headline font-bold text-sm leading-tight line-clamp-2">
              {post.text_overlay}
            </p>
          </div>
        )}
        {/* Status badge */}
        <div className="absolute top-3 right-3">
          <Badge 
            className={post.status === 'published' 
              ? 'bg-accent text-white border-0 shadow-lg' 
              : 'bg-white/90 text-muted-foreground border-border'
            }
          >
            {post.status === 'published' ? (
              <><CheckCircle2 className="w-3 h-3 mr-1" /> Published</>
            ) : (
              <><Clock className="w-3 h-3 mr-1" /> Draft</>
            )}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-foreground line-clamp-2 leading-relaxed flex-1">
            {post.caption || post.post_intent}
          </p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuItem onClick={handleCopyCaption} className="cursor-pointer gap-2">
                <Copy className="w-4 h-4" /> Copy Caption
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleToggleStatus} className="cursor-pointer gap-2">
                <Send className="w-4 h-4" />
                {post.status === 'draft' ? 'Mark as Published' : 'Move to Drafts'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="w-4 h-4" />
                {isDeleting ? 'Deleting...' : 'Delete'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Meta row */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <PlatformIcon className="w-3.5 h-3.5" />
            <span>{post.platform}</span>
          </div>
          <span>{format(new Date(post.created_at), 'MMM d, yyyy')}</span>
        </div>
      </div>
    </div>
  );
}
