"use client"

import { AnimatePresence, motion } from "framer-motion"
import { ChevronUp } from "lucide-react"; 
import { Button } from "./ui/button";

export default function ArrowToTop({ isVisible, scrollToTop }: { isVisible: boolean, scrollToTop: () => void }) {
  return (
    <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="fixed bottom-8 right-8 z-50"
            >
              <Button
                size="icon"
                onClick={scrollToTop}
                className="rounded-full shadow-lg bg-orange-500 cursor-pointer hover:bg-orange-600 text-white w-12 h-12 active:shadow-foreground/40 transition-all duration-200"
              >
                <ChevronUp className="w-6 h-6" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
  );
}