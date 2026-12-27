'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FiPause, FiPlay, FiVolume2 } from 'react-icons/fi';
import { useReduce } from './TextFx';
import styles from './CvVideo.module.css';

/**
 * La vidéo CV, en grand.
 * 1. Aperçu : elle tourne en boucle et sans le son quand elle est à l'écran,
 *    et rien n'est téléchargé avant qu'on s'en approche.
 * 2. Au clic : elle repart du début avec le son et les commandes du navigateur.
 * En mouvement réduit, en économie de données ou si le navigateur refuse la
 * lecture automatique : image fixe et bouton lecture.
 *
 * @param {object} props.video { src, mobileSrc, poster, label, description }
 */
export default function CvVideo({ video }) {
    const reduce = useReduce();
    const frame = useRef(null);
    const ref = useRef(null);
    // Mis en pause à la main : la vidéo ne repart pas seule au retour à l'écran.
    const held = useRef(false);
    const [withSound, setWithSound] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [near, setNear] = useState(false);

    // L'image fixe attend elle aussi qu'on approche : le premier affichage de la page ne paie rien.
    useEffect(() => {
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setNear(true);
                io.disconnect();
            },
            { rootMargin: '900px 0px' }
        );
        io.observe(frame.current);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        const v = ref.current;
        if (!v || withSound) return undefined;
        v.muted = true;
        const still = reduce || navigator.connection?.saveData;
        if (still) {
            v.pause();
            return undefined;
        }

        const ahead = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                v.preload = 'auto';
                ahead.disconnect();
            },
            { rootMargin: '300px 0px' }
        );
        const seen = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) v.pause();
                else if (!held.current) v.play().catch(() => {});
            },
            { threshold: 0.35 }
        );
        ahead.observe(v);
        seen.observe(v);
        return () => {
            ahead.disconnect();
            seen.disconnect();
        };
    }, [reduce, withSound]);

    // Avec le son : pause quand on la dépasse, sans jamais relancer le son toute seule.
    useEffect(() => {
        const v = ref.current;
        if (!v || !withSound) return undefined;
        const io = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting && document.pictureInPictureElement !== v) v.pause();
        });
        io.observe(v);
        return () => io.disconnect();
    }, [withSound]);

    const startWithSound = () => {
        const v = ref.current;
        v.loop = false;
        v.muted = false;
        v.currentTime = 0;
        v.play().catch(() => {});
        setWithSound(true);
        // Le bouton disparaît : le clavier continue sur les commandes de la vidéo.
        v.focus({ preventScroll: true });
    };

    const togglePreview = () => {
        const v = ref.current;
        held.current = !v.paused;
        if (v.paused) v.play().catch(() => {});
        else v.pause();
    };

    const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'center center'] });
    const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);

    return (
        <div ref={frame}>
            <motion.div className={styles.frame} style={reduce ? undefined : { scale }}>
                <video
                    ref={ref}
                    className={styles.video}
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster={near ? video.poster : undefined}
                    controls={withSound}
                    tabIndex={withSound ? 0 : -1}
                    aria-label={video.label}
                    aria-describedby="video-cv-description"
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                >
                    <source src={video.mobileSrc} type="video/mp4" media="(max-width: 768px)" />
                    <source src={video.src} type="video/mp4" />
                </video>

                {!withSound && (
                    <>
                        <button type="button" className={styles.cover} onClick={startWithSound} tabIndex={-1} aria-hidden="true" />
                        <div className={styles.controls}>
                            {playing && (
                                <button type="button" className={`${styles.control} ${styles.round}`} onClick={togglePreview} aria-label="Mettre l'aperçu en pause">
                                    <FiPause aria-hidden="true" />
                                </button>
                            )}
                            <button type="button" className={styles.control} onClick={startWithSound}>
                                {playing ? <FiVolume2 aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                                {playing ? 'Activer le son' : 'Lire la vidéo'}
                            </button>
                        </div>
                    </>
                )}
            </motion.div>
            <p id="video-cv-description" className={styles.srOnly}>{video.description}</p>
        </div>
    );
}
