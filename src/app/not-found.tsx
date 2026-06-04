"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Frown, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 space-y-6">
      
      <div className="relative">
        <div className="absolute inset-0 bg-orange-500/20 blur-2xl rounded-full" />
        <Frown className="w-24 h-24 text-orange-500 relative z-10 animate-pulse" />
      </div>

      <div className="space-y-2">
        <h1 className="text-6xl font-bold tracking-tighter">404</h1>
        <h2 className="text-2xl font-semibold text-muted-foreground">
          Glitch in the Matrix
        </h2>
        <p className="text-muted-foreground max-w-[400px] mx-auto mt-4">
          Oops, it looks like the zone you want to visit doesn't exist or isn't ready yet.
        </p>
      </div>

      <Button asChild className="mt-8 bg-orange-500 hover:bg-orange-600 text-white rounded-xl">
        <Link href="/">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Return to Base Camp
        </Link>
      </Button>
      
    </div>
  );
}