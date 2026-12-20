import type { ReactNode } from "react";

/**
 * Route template — gives every navigation a subtle, consistent
 * entrance transition without interrupting the user.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
