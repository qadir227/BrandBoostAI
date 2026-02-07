
"use client";

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Instagram, Linkedin, Search, Filter, Download, Trash2, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function LibraryPage() {
  const libraryItems = [
    { id: 1, title: 'Olympic Theme - Hackathon', platform: 'Instagram', date: 'Feb 10, 2024', image: '10' },
    { id: 2, title: 'Olympic Theme - Hackathon', platform: 'LinkedIn', date: 'Feb 10, 2024', image: '11' },
    { id: 3, title: 'Demo Day Announcement', platform: 'LinkedIn', date: 'Feb 05, 2024', image: '12' },
    { id: 4, title: 'Speaker Spotlight: Sarah', platform: 'Instagram', date: 'Feb 01, 2024', image: '13' },
    { id: 5, title: 'Prize Pool Reveal', platform: 'LinkedIn', date: 'Jan 28, 2024', image: '14' },
    { id: 6, title: 'Early Bird Reminder', platform: 'Instagram', date: 'Jan 15, 2024', image: '15' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Content Library</h2>
          <p className="text-muted-foreground">All your brand-aware generated content in one place.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search posts..." className="pl-10 rounded-xl" />
          </div>
          <Button variant="outline" size="icon" className="rounded-xl shrink-0">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {libraryItems.map((item) => (
          <Card key={item.id} className="group border-none shadow-sm bg-white overflow-hidden rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1">
            <div className="aspect-[4/5] bg-muted relative">
              <img 
                src={`https://picsum.photos/seed/${item.image}/400/500`} 
                alt={item.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 px-4">
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Calendar className="w-4 h-4" />
                </Button>
                <Button variant="destructive" size="icon" className="rounded-full">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                {item.platform === 'Instagram' ? <Instagram className="w-3 h-3 text-pink-500" /> : <Linkedin className="w-3 h-3 text-blue-600" />}
                {item.platform}
              </div>
            </div>
            <CardContent className="p-4 space-y-1">
              <p className="font-semibold truncate">{item.title}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {item.date}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
