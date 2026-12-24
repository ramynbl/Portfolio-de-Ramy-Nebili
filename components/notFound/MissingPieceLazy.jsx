'use client';

import dynamic from 'next/dynamic';

// La 404 de la racine est connue de toutes les pages : le jeu n'est téléchargé
// que lorsqu'elle s'affiche vraiment.
const MissingPiece = dynamic(() => import('./MissingPiece'), { ssr: false });

export default function MissingPieceLazy(props) {
    return <MissingPiece {...props} />;
}
