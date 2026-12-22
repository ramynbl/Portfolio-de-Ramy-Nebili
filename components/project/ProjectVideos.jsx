'use client';

import { useState, useSyncExternalStore } from 'react';
import { FiArrowUpRight, FiMousePointer, FiVolume2, FiVolumeX } from 'react-icons/fi';
import DeviceFrame, { DEVICES } from './DeviceFrame';
import Reveal from './Reveal';
import { track } from '@/lib/analytics';
import styles from './ProjectVideos.module.css';

const WIDE = '(min-width: 769px)';
const subscribe = (cb) => {
    const mq = window.matchMedia(WIDE);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
};

/** Vrai seulement sur grand écran, côté navigateur : les iframes ne se chargent pas sur téléphone. */
function useWide() {
    return useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
}

/**
 * Le vrai site dans l'écran : chargé à sa largeur réelle (1440 px pour
 * l'ordinateur, 390 px pour le téléphone), puis réduit à la taille de l'écran.
 */
function LiveSite({ url, type, title, onLoad }) {
    const [sw, sh] = DEVICES[type].screen;
    const width = type === 'macbook' ? 1440 : sw;
    const k = sw / width;
    return (
        <iframe
            src={url}
            title={`${title}, le site en ligne sur ${type === 'macbook' ? 'ordinateur' : 'téléphone'}`}
            className={styles.frame}
            onLoad={onLoad}
            style={{ width, height: sh / k, transform: `scale(${k})` }}
        />
    );
}

/**
 * Une capture pleine page dans l'écran : elle défile lentement jusqu'en bas
 * au survol, puis remonte. Sert quand le site n'est plus en ligne.
 */
function ScrollShot({ src, alt, type }) {
    const [sw, sh] = DEVICES[type].screen;
    const [shift, setShift] = useState(0);
    return (
        // eslint-disable-next-line @next/next/no-img-element -- capture pleine page dans un écran mis à l'échelle
        <img
            src={src}
            alt={alt}
            loading="lazy"
            className={styles.scrollShot}
            onLoad={(e) => setShift(Math.max(0, (e.currentTarget.naturalHeight * sw) / e.currentTarget.naturalWidth - sh))}
            style={{ '--shift': `${-shift}px`, '--time': `${Math.max(3, shift / 320)}s` }}
        />
    );
}

/**
 * Un appareil avec le vrai site. Un voile transparent laisse la page défiler
 * normalement ; la bulle suit la souris, et un clic rend la main au site.
 * Avec une capture (`poster`), le vrai site ne se charge qu'au survol, au focus
 * ou au clic : la page reste légère et finit de charger (Google compris).
 * La capture reste posée jusqu'au clic : un jeu 3D peut être « chargé » bien avant
 * d'afficher sa scène, et l'écran resterait blanc.
 */
function Device({ type, url, title, wide, poster, label = 'Visiter le site ici', sound = false, demo = false }) {
    const [cursor, setCursor] = useState(null);
    const [active, setActive] = useState(false);
    const [wanted, setWanted] = useState(!poster);
    const [loaded, setLoaded] = useState(false);
    const want = () => setWanted(true);
    // Le jeu vient d'un autre site : le portfolio ne peut pas baisser son volume.
    // « Couper le son » décharge donc la démo (silence complet) ; « Remettre le son » la relance.
    // En changeant de page, le composant est démonté et tout repart à zéro.
    const [paused, setPaused] = useState(false);

    return (
        <div className={styles.device}>
            <DeviceFrame type={type}>
                {wide && wanted && !paused && <LiveSite url={url} type={type} title={title} onLoad={() => setLoaded(true)} />}
                {poster && !paused && (
                    // eslint-disable-next-line @next/next/no-img-element -- capture dans un écran mis à l'échelle
                    <img src={poster} alt="" className={`${styles.poster} ${active && loaded ? styles.posterGone : ''}`} loading="lazy" decoding="async" />
                )}
                {paused && (
                    <div className={styles.paused}>
                        <FiVolumeX aria-hidden="true" />
                        <span>Démo en pause, son coupé</span>
                    </div>
                )}
            </DeviceFrame>
            {sound && wide && active && (
                <button
                    type="button"
                    className={styles.sound}
                    onClick={() => setPaused((v) => !v)}
                    aria-pressed={paused}
                >
                    {paused ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
                    {paused ? 'Remettre le son' : 'Couper le son'}
                </button>
            )}
            {!active && (
                <button
                    type="button"
                    className={styles.open}
                    onClick={() => {
                        want();
                        setActive(true);
                        if (demo) track('demo_start', { project: title });
                    }}
                    onPointerEnter={want}
                    onFocus={want}
                    onPointerMove={(e) => {
                        if (e.pointerType !== 'mouse') return;
                        const r = e.currentTarget.getBoundingClientRect();
                        setCursor({ x: e.clientX - r.left, y: e.clientY - r.top });
                    }}
                    onPointerLeave={() => setCursor(null)}
                    aria-label={`${label}, sur ${type === 'macbook' ? 'ordinateur' : 'téléphone'}`}
                >
                    <span
                        className={`${styles.bubble} ${cursor ? styles.follow : ''}`}
                        style={cursor ? { transform: `translate(${cursor.x}px, ${cursor.y}px) translate(-50%, -50%)` } : undefined}
                        aria-hidden="true"
                    >
                        {label}
                    </span>
                </button>
            )}
        </div>
    );
}

/**
 * Le site en ligne, dans un MacBook et un iPhone, à faire défiler.
 * Sur téléphone (le défilement serait piégé dans l'écran) : une capture
 * fixe dans l'iPhone et un lien vers le site.
 */
export default function ProjectVideos({ url, title, mobileShot, shots, posters = {}, devices = ['macbook', 'iphone'], note = 'Cliquez sur un écran pour visiter le site ici', sound = false }) {
    const phoneOnly = devices.length === 1 && devices[0] === 'iphone';
    const macOnly = devices.length === 1 && devices[0] === 'macbook';
    const wide = useWide();
    const demo = /jouer/i.test(note); // un jeu à essayer, pas un site à visiter
    if (shots) {
        return (
            <section className={`container ${styles.section}`} aria-label="Le site">
                <div className={`${styles.stage} ${styles.shots}`}>
                    <p className={styles.note}>
                        <FiMousePointer aria-hidden="true" /> {note}
                    </p>
                    <Reveal className={styles.desktop}>
                        <div className={styles.device}>
                            <DeviceFrame type="macbook">
                                <ScrollShot src={shots.macbook} alt={`${title}, la page d'accueil sur ordinateur`} type="macbook" />
                            </DeviceFrame>
                        </div>
                    </Reveal>
                    <Reveal delay={0.12} className={styles.mobileShots}>
                        <div className={styles.device}>
                            <DeviceFrame type="iphone">
                                <ScrollShot src={shots.iphone} alt={`${title}, la page d'accueil sur téléphone`} type="iphone" />
                            </DeviceFrame>
                        </div>
                    </Reveal>
                </div>
            </section>
        );
    }
    if (!url) return null;

    return (
        <section className={`container ${styles.section}`} aria-label="Le site en ligne">
            <div className={`${styles.stage} ${phoneOnly ? styles.phoneOnly : ''} ${macOnly ? styles.macOnly : ''}`}>
                <p className={styles.note}>
                    <FiMousePointer aria-hidden="true" /> {note}
                </p>
                {devices.includes('macbook') && (
                    <Reveal className={styles.desktop}>
                        <Device type="macbook" demo={demo} url={url} title={title} wide={wide} sound={sound} poster={posters.macbook} />
                    </Reveal>
                )}
                {!macOnly && (
                    <Reveal delay={0.12} className={styles.mobile}>
                        <Device type="iphone" demo={demo} url={url} title={title} wide={wide} sound={sound} poster={posters.iphone} label={phoneOnly ? 'Jouer ici' : undefined} />
                    </Reveal>
                )}
                {mobileShot && (
                    <div className={styles.still}>
                        {/* Une expérience sur ordinateur garde son MacBook, avec une capture fixe. */}
                        <DeviceFrame type={macOnly ? 'macbook' : 'iphone'}>
                            {/* eslint-disable-next-line @next/next/no-img-element -- capture dans un écran mis à l'échelle */}
                            <img src={mobileShot} alt={macOnly ? `${title}, la scène du jeu` : `${title}, la page d'accueil sur téléphone`} className={styles.shot} loading="lazy" />
                        </DeviceFrame>
                    </div>
                )}
            </div>
            <a className={styles.visit} href={url} target="_blank" rel="noopener noreferrer">
                Visiter le site <FiArrowUpRight aria-hidden="true" />
            </a>
        </section>
    );
}
