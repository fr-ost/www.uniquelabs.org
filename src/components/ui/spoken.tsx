import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * A statement that lights up word by word while the visitor scrolls (.spoken
 * in globals.css). `role="text"` is for VoiceOver on iPhones, which would stop
 * at every single word otherwise. Other browsers do not know it and do not
 * need it.
 */
export function Spoken({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p className={cn("spoken", className)}>
      <span role="text">
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            <span style={{ "--at": +(i / words.length).toFixed(3) } as CSSProperties}>{word}</span>
          </Fragment>
        ))}
      </span>
    </p>
  );
}
