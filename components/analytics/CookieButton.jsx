'use client';

import { OPEN } from '@/lib/analytics';

/** Rouvre le bandeau pour changer d'avis. */
export default function CookieButton({ className = '' }) {
    return (
        <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN))}>
            Gérer les cookies
        </button>
    );
}
