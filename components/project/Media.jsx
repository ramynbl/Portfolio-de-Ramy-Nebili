import Image from 'next/image';
import InViewVideo from './InViewVideo';

/** Image ou vidéo d'un projet (vidéo : muette, en boucle, avec affiche, jouée seulement à l'écran). */
export default function Media({ item, title, sizes, className, priority = false }) {
    if (!item) return null;
    if (item.type === 'video') {
        return (
            <InViewVideo className={className} src={item.src} poster={item.poster || undefined} label={item.alt || title} />
        );
    }
    return (
        <Image
            src={item.src}
            alt={item.alt || title}
            width={item.width || 1600}
            height={item.height || 1000}
            sizes={sizes}
            className={className}
            {...(priority ? { preload: true } : {})}
        />
    );
}
