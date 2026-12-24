'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Logo, { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';
import { LOGO_MODEL_URL } from '@/lib/aboutPreload';
import { hasFastWebGL } from '@/lib/webgl';
import styles from './MissingPiece.module.css';

const SNAP = 0.4; // distance d'aimantation, en part de la taille de la pièce
const STEP = 0.2; // un appui sur une flèche
const LEAVE_MS = 1100;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * « 4 ? 4 » : le R est tombé sous le trou. On l'attrape (souris, doigt) ou on le
 * pousse aux flèches ; posé à sa place, il ramène à l'accueil avec le rideau.
 * La 3D n'est qu'un habillage : sans elle, le R en SVG se joue pareil.
 */
export default function MissingPiece({ label, done, doneStill }) {
    const board = useRef(null);
    const slot = useRef(null);
    const piece = useRef(null);
    const canvas = useRef(null);
    const home = useRef(null);
    const scene = useRef(null);
    const pos = useRef({ x: 0, y: 0 });
    const drag = useRef(null);
    const timer = useRef(0);
    const [near, setNear] = useState(false);
    const [placed, setPlaced] = useState(false);
    const [still, setStill] = useState(false);
    const [has3D, setHas3D] = useState(false);

    useEffect(() => {
        if (reducedMotion() || navigator.connection?.saveData || !hasFastWebGL()) return undefined;
        let cancelled = false;
        const fail = () => {
            scene.current?.dispose();
            scene.current = null;
            setHas3D(false);
        };
        import('./pieceScene')
            .then(({ createPieceScene }) =>
                createPieceScene(canvas.current, { url: LOGO_MODEL_URL, onSlow: fail })
            )
            .then((created) => {
                if (cancelled) return created.dispose();
                scene.current = created;
                setHas3D(true);
            })
            .catch(fail);
        return () => {
            cancelled = true;
            scene.current?.dispose();
            scene.current = null;
        };
    }, []);

    useEffect(() => () => clearTimeout(timer.current), []);

    // Écart entre la pièce (là où elle est) et le trou, en pixels.
    const gap = () => {
        const a = piece.current.getBoundingClientRect();
        const b = slot.current.getBoundingClientRect();
        return { x: b.left - a.left, y: b.top - a.top, size: b.width };
    };

    const move = (x, y) => {
        pos.current = { x, y };
        piece.current.style.translate = `${x}px ${y}px`;
    };

    // Déplacement demandé, borné à l'écran en largeur et au plateau en hauteur.
    const push = (dx, dy) => {
        const r = piece.current.getBoundingClientRect();
        const b = board.current.getBoundingClientRect();
        const width = document.documentElement.clientWidth;
        const x = Math.min(Math.max(dx, -r.left), width - r.right);
        const y = Math.min(Math.max(dy, b.top - r.top), b.bottom - r.bottom);
        move(pos.current.x + x, pos.current.y + y);
    };

    const place = () => {
        if (placed) return;
        const d = gap();
        const calm = reducedMotion();
        piece.current.dataset.settling = '';
        move(pos.current.x + d.x, pos.current.y + d.y);
        setStill(calm);
        setPlaced(true);
        setNear(false);
        scene.current?.settle();
        if (!calm) timer.current = setTimeout(() => home.current?.click(), LEAVE_MS);
    };

    const isNear = () => {
        const d = gap();
        return Math.hypot(d.x, d.y) < d.size * SNAP;
    };

    const onPointerDown = (e) => {
        if (placed || e.button > 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        delete piece.current.dataset.settling;
        piece.current.dataset.held = '';
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 };
    };

    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        d.x = e.clientX;
        d.y = e.clientY;
        d.travel += Math.hypot(dx, dy);
        push(dx, dy);
        scene.current?.lean(dx, dy);
        setNear(isNear());
    };

    const onPointerUp = (e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        drag.current = null;
        delete piece.current.dataset.held;
        if (e.type !== 'pointerup') return;
        if (isNear()) place();
        else if (d.travel < 6) scene.current?.spin();
    };

    const onKeyDown = (e) => {
        const arrow = ARROWS[e.key];
        if (!arrow || placed) return;
        e.preventDefault();
        const step = piece.current.offsetWidth * STEP * (e.shiftKey ? 2.5 : 1);
        delete piece.current.dataset.settling; // sans glissement : la position se lit tout de suite
        push(arrow[0] * step, arrow[1] * step);
        scene.current?.lean(arrow[0] * step, arrow[1] * step);
        if (isNear()) place();
    };

    // Entrée ou Espace (clic sans pointeur) : on pose la pièce directement.
    const onClick = (e) => {
        if (e.detail === 0) place();
    };

    return (
        <div ref={board} className={styles.board} data-placed={placed || undefined}>
            <div className={styles.row} aria-hidden="true">
                <span className={`${styles.digit} ${styles.left}`}>4</span>
                <span ref={slot} className={styles.slot} data-near={near || undefined}>
                    <svg viewBox={LOGO_VIEWBOX} focusable="false">
                        <path d={LOGO_PATH} />
                        <circle cx="1090.017" cy="964.767" r="91.914" />
                    </svg>
                </span>
                <span className={`${styles.digit} ${styles.right}`}>4</span>
            </div>

            <button
                ref={piece}
                type="button"
                className={styles.piece}
                aria-label={label}
                aria-disabled={placed}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
                onClick={onClick}
            >
                <span className={styles.body}>
                    {!has3D && <Logo className={styles.flat} />}
                    <span ref={canvas} className={styles.canvas} />
                </span>
            </button>

            <p className={styles.status} role="status">
                {placed ? (still ? doneStill : done) : ''}
            </p>
            {/* Cliqué par le jeu : PageTransition joue alors son rideau. */}
            <Link ref={home} href="/" tabIndex={-1} aria-hidden="true" className={styles.hidden}>
                Accueil
            </Link>
        </div>
    );
}
