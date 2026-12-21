"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { authClient } from "@/lib/auth-client";

interface JoinDonorLinkProps {
  className?: string;
  /** Button label shown to visitors who are not signed in. */
  label?: string;
  /** Button label shown to visitors who already have an active session. */
  signedInLabel?: string;
  /** Optional icon or other content rendered after the label. */
  trailing?: ReactNode;
}

/**
 * Auth-aware "Join as a Donor" call to action.
 *
 * Visitors without a session are sent to the registration page. Signed-in
 * donors go straight to their dashboard instead of being bounced back to the
 * auth pages.
 */
export function JoinDonorLink({
  className,
  label = "Join as a Donor",
  signedInLabel = "Go to Dashboard",
  trailing,
}: JoinDonorLinkProps) {
  const { data: session, isPending } = authClient.useSession();
  const signedIn = !isPending && Boolean(session?.user);

  return (
    <Link href={signedIn ? "/dashboard" : "/register"} className={className}>
      <span>{signedIn ? signedInLabel : label}</span>
      {trailing}
    </Link>
  );
}
