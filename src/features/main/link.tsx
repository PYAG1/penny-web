"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  IconSend
} from "@tabler/icons-react";
import { useRef, useState } from "react";

export default function LinkCapture() {
  const [input, setInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      // TODO: Process the URL/link input
      console.log('Processing link:', input.trim());
    }
  };

  return (
    <div className="w-full sm:max-w-3xl">
      <div className="bg-background border border-border rounded-2xl overflow-hidden">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="sr-only"
          onChange={() => {}}
        />

        <div className="px-3 pt-3 pb-2">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="paste links here..."
              className="flex-1 bg-transparent! p-0 border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder-muted-foreground resize-none border-none outline-none text-sm min-h-10 max-h-[25vh]"
              rows={1}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = target.scrollHeight + "px";
              }}
            />
            <Button
              type="submit"
              disabled={!input.trim()}
              className="size-8 p-0 rounded-full bg-primary disabled:opacity-50 disabled:cursor-not-allowed shrink-0 self-end"
            >
              <IconSend className="size-4 text-primary-foreground" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
