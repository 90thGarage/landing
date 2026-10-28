'use client';

import type { ReactNode } from 'react';
import { openContactModal } from './contactEvents';

/* A link that opens the inquiry modal. Without JavaScript it is still a plain
   mailto link. */
export function ContactButton({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        openContactModal();
      }}
    >
      {children}
    </a>
  );
}
