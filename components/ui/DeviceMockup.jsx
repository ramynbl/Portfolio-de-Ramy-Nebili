import Image from 'next/image';
import styles from './DeviceMockup.module.css';

/** Média { type, src, poster, alt } qui remplit l'écran d'un appareil. */
function Screen({ media, sizes, eager }) {
    if (media.type === 'video') {
        return (
            <video
                className={styles.media}
                autoPlay
                loop
                muted
                playsInline
                preload={eager ? 'auto' : 'metadata'}
                poster={media.poster || undefined}
                aria-label={media.alt}
            >
                <source src={media.src} type="video/mp4" />
            </video>
        );
    }
    return (
        <Image
            src={media.src}
            alt={media.alt || ''}
            fill
            sizes={sizes}
            className={styles.media}
            loading={eager ? 'eager' : 'lazy'}
        />
    );
}

/**
 * Présentation d'un projet dans des appareils dessinés en CSS :
 * un Mac pour la version bureau, un iPhone devant si une version mobile existe.
 * `device="image"` affiche le visuel tel quel (il est déjà un mockup).
 */
export default function DeviceMockup({ cover, mobile, device = 'mac', eager = false }) {
    if (device === 'image') {
        return (
            <div className={styles.plain}>
                <Screen media={cover} sizes="(max-width: 900px) 100vw, 60vw" eager={eager} />
            </div>
        );
    }

    return (
        <div className={styles.stage}>
            <div className={styles.mac}>
                <div className={styles.macScreen}>
                    <Screen media={cover} sizes="(max-width: 900px) 100vw, 60vw" eager={eager} />
                </div>
                <div className={styles.macBase} aria-hidden="true" />
            </div>

            {mobile && (
                <div className={styles.phone} data-phone>
                    <div className={styles.phoneScreen}>
                        <Screen media={mobile} sizes="180px" eager={eager} />
                    </div>
                </div>
            )}
        </div>
    );
}
