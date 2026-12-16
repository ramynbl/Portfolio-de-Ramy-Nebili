import Image from 'next/image';

/** Image ou vidéo d'un projet (vidéo : muette, en boucle, avec affiche). */
export default function Media({ item, title, sizes, className, priority = false }) {
    if (!item) return null;
    if (item.type === 'video') {
        return (
            <video
                className={className}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster={item.poster || undefined}
                aria-label={item.alt || title}
            >
                <source src={item.src} type="video/mp4" />
            </video>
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
