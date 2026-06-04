"use client"

import { Heart, Bug } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t bg-background py-6">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
        
        <div className="flex items-center gap-2">
          <Bug className="w-4 h-4 text-green-500" />
          <span>Found a bug or the information is not accurate? <a href="mailto:contact@levelup.com" className="underline hover:text-orange-500">Contact me</a></span>
        </div>

        <div>© {new Date().getFullYear()} LEVELUP</div>

        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-orange-500" />
          <span>Support the project? <a href="#" className="underline hover:text-orange-500">Donate</a></span>
        </div>

      </div>
    </footer>
  );
}