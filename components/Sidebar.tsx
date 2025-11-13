'use client';

import SidebarContent from './SidebarContent';

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white/80 backdrop-blur-sm border-r border-primary/20 shadow-sm z-40 hidden md:flex flex-col">
      <div className="flex flex-col h-full p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-serif text-primary font-semibold">
            AyaOba Alase
          </h1>
          <p className="text-xs text-foreground/60 mt-1">Admin Portal</p>
        </div>
        <SidebarContent />
      </div>
    </aside>
  );
}

