'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import DeviceFrame from './DeviceFrame';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';
import { Loop, Carousel, Pages, Components } from './story/GameVisuals';
import { Chat, Gauge, Admin, Cms } from './story/ArkticVisuals';
import { SceneVideo, Milestones } from './story/GhibliVisuals';
import { Slideshow } from './story/StudyPingVisuals';
import styles from './StepVisuals.module.css';

/* eslint-disable @next/next/no-img-element -- images décoratives de montage, tailles libres */
/*
 * Visuels des étapes « De l'audit à la livraison », faits en code avec les
 * vrais écrans du projet. Chaque visuel s'anime seulement quand son étape
 * est affichée (`active`), et reste fixe en mouvement réduit (CSS).
 */

/** Audit : les pages de l'ancien site passées en revue une à une. */
function Audit({ active, pages = 24 }) {
    const reduce = useReducedMotion();
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!active || reduce) return;
        const id = setInterval(() => setCount((d) => (d >= pages ? d : d + 1)), 170);
        return () => clearInterval(id);
    }, [active, reduce, pages]);
    const done = reduce ? pages : count;

    return (
        <div className={styles.audit} aria-hidden="true">
            <div className={styles.auditGrid}>
                {Array.from({ length: pages }, (_, i) => (
                    <div key={i} className={`${styles.page} ${i < done ? styles.checked : ''} ${i === done ? styles.reading : ''}`}>
                        <span className={styles.pBar} style={{ width: `${48 + ((i * 37) % 40)}%` }} />
                        <span className={styles.pBlock} />
                        <span className={styles.pLine} />
                        <span className={styles.pLine} style={{ width: `${55 + ((i * 23) % 35)}%` }} />
                        <span className={styles.tick}>✓</span>
                    </div>
                ))}
            </div>
            <p className={styles.auditCount}>
                <strong>{String(done).padStart(2, '0')}</strong> / {pages} pages relues
            </p>
        </div>
    );
}

/**
 * Design : les maquettes Figma découpées en écrans, posées en mosaïque
 * inclinée (façon planche de présentation), avec quelques écrans mobiles.
 * Chaque colonne glisse lentement, une sur deux en sens inverse.
 */
function Design({ slides, phones = [] }) {
    // Un écran mobile glissé dans trois des quatre colonnes
    const phoneIn = { 1: phones[0], 3: phones[1], 0: phones[2] };
    const cols = [0, 1, 2, 3].map((c) => {
        const col = slides.filter((_, i) => i % 4 === c).map((src) => ({ src, phone: false }));
        if (phoneIn[c]) col.splice(1, 0, { src: phoneIn[c], phone: true });
        return col;
    });
    return (
        <div className={styles.design} aria-hidden="true">
            <div className={styles.montage}>
                {cols.map((col, c) => (
                    <div key={c} className={`${styles.col} ${c % 2 ? styles.colDown : ''}`}>
                        {[...col, ...col, ...col, ...col].map((item, i) => (
                            <img key={i} src={item.src} alt="" className={item.phone ? styles.phone : styles.slide} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

/** Prototype : la maquette mobile parcourue dans un iPhone, le R en incrustation. */
function Prototype({ src }) {
    return (
        <div className={styles.proto} aria-hidden="true">
            <svg className={styles.protoMark} viewBox={LOGO_VIEWBOX} xmlns="http://www.w3.org/2000/svg">
                <path d={LOGO_PATH} />
                <circle cx="1090.017" cy="964.767" r="91.914" />
            </svg>
            <div className={styles.protoPhone}>
                <DeviceFrame type="iphone">
                    <img src={src} alt="" className={styles.protoScreen} loading="lazy" />
                    <span className={styles.tap} />
                </DeviceFrame>
            </div>
        </div>
    );
}

/**
 * Intégration : la maquette Figma et la page en ligne superposées.
 * Le curseur balaie seul tant qu'on n'y touche pas ; ensuite il suit le doigt
 * ou la souris (et les flèches du clavier).
 */
function Integration({ before, after }) {
    const [pos, setPos] = useState(null);
    const manual = pos !== null;
    const stop = (e) => e.stopPropagation(); // pas de changement d'étape au glissé

    return (
        <div className={styles.compare}>
            <img src={after} alt="" className={styles.cmpImg} />
            <div
                className={`${styles.cmpTop} ${manual ? '' : styles.cmpAuto}`}
                style={manual ? { clipPath: `inset(0 ${100 - pos}% 0 0)` } : undefined}
            >
                <img src={before} alt="" className={styles.cmpImg} />
            </div>
            <span className={`${styles.cmpLine} ${manual ? '' : styles.cmpLineAuto}`} style={manual ? { left: `${pos}%` } : undefined} aria-hidden="true">
                <span className={styles.cmpKnob} />
            </span>
            <span className={`${styles.cmpTag} ${styles.cmpTagL}`} aria-hidden="true">Maquette Figma</span>
            <span className={`${styles.cmpTag} ${styles.cmpTagR}`} aria-hidden="true">Site en ligne</span>
            <input
                type="range"
                min="0"
                max="100"
                value={manual ? pos : 50}
                onChange={(e) => setPos(Number(e.target.value))}
                onPointerDown={stop}
                onPointerUp={stop}
                className={styles.cmpRange}
                aria-label="Comparer la maquette Figma et le site en ligne"
            />
        </div>
    );
}

/** Livraison : la scène Flow (iPhone penché, home du site incrustée), le texte dans l'espace laissé libre. */
function Delivery({ src, text, lines }) {
    return (
        <div className={styles.delivery}>
            <img src={src} alt="" className={styles.deliveryImg} loading="lazy" />
            {lines ? (
                // Phrase posée ligne par ligne sur la scène : x et y en % du cadre, y = ligne de base.
                <p className={styles.deliveryLines}>
                    {lines.map((l) => (
                        <span key={l.text} style={{ left: `${l.x}%`, top: `${l.y}%` }}>{l.text}</span>
                    ))}
                </p>
            ) : (
                <p className={styles.deliveryText}>{text}</p>
            )}
        </div>
    );
}

/** Le visuel d'une étape : un composant codé, ou une image. */
export default function StepVisual({ step, active, title }) {
    const v = step.visual;
    if (v?.type === 'audit') return <Audit key={String(active)} active={active} pages={v.pages} />;
    if (v?.type === 'design') return <Design slides={v.slides} phones={v.phones} />;
    if (v?.type === 'prototype') return <Prototype src={v.src} />;
    if (v?.type === 'integration') return <Integration before={v.before} after={v.after} />;
    if (v?.type === 'delivery') return <Delivery src={v.src} text={v.text} lines={v.lines} />;
    if (v?.type === 'loop') return <Loop active={active} steps={v.steps} />;
    if (v?.type === 'carousel') return <Carousel shots={v.shots} />;
    if (v?.type === 'pages') return <Pages active={active} {...v} />;
    if (v?.type === 'chat') return <Chat active={active} messages={v.messages} />;
    if (v?.type === 'gauge') return <Gauge active={active} shot={v.shot} max={v.max} />;
    if (v?.type === 'admin') return <Admin active={active} rows={v.rows} />;
    if (v?.type === 'cms') return <Cms active={active} before={v.before} after={v.after} place={v.place} />;
    if (v?.type === 'scene-video') return <SceneVideo active={active} src={v.src} poster={v.poster} alt={v.alt} notes={v.notes} notesLeft={v.notesLeft} />;
    if (v?.type === 'slideshow') return <Slideshow active={active} slides={v.slides} />;
    if (v?.type === 'milestones') return <Milestones active={active} total={v.total} rewards={v.rewards} />;
    if (v?.type === 'components') return <Components active={active} shot={v.shot} parts={v.parts} />;
    if (!step.media) return null;
    return (
        <Image
            src={step.media.src}
            alt={active ? `${title} : ${step.media.alt}` : ''}
            width={step.media.width || 1600}
            height={step.media.height || 1000}
            sizes="(max-width: 900px) 92vw, 680px"
            className={styles.image}
        />
    );
}
