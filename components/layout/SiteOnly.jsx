'use client';

import { usePathname } from 'next/navigation';

/** Éléments du site public (transition, bandeau, mesure) : absents du backoffice. */
export default function SiteOnly({ children }) {
    return /^\/admin(\/|$)/.test(usePathname()) ? null : children;
}
