import type { ReactNode } from "react";

export function LaunchAppLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <a href="/launch" target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
