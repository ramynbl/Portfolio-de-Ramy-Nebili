// Scène three.js du logo « R » (hero de la page À propos).
// Module chargé à la demande, jamais côté serveur : voir HeroLogo3D.jsx.
import {
    NeutralToneMapping,
    AmbientLight,
    Box3,
    Color,
    DirectionalLight,
    Group,
    MathUtils,
    Mesh,
    PerspectiveCamera,
    Scene,
    SRGBColorSpace,
    Vector3,
    WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const MAX_DPR = 1.75;
const AMBIENT = 1.6;
const BRAND = '#faaa0e'; // = --brand par défaut (globals.css) ; suit ensuite la pastille de couleur
const currentBrand = () => getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || BRAND;
const smooth = (a, b, x) => {
    const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// progressRef.current : avancement 0 à 1 du hero épinglé (écrit par PinnedHero au scroll).
export async function createLogoScene(container, { url, progressRef, reducedMotion = false, onReady, onSlow }) {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 0.9;
    container.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    // Matière mate : pas d'environnement, juste ambiance + lumière principale + rebord.
    const rim = new DirectionalLight(0xffffff, 0.5);
    rim.position.set(-3, 2.5, -2);
    scene.add(rim);
    scene.add(new AmbientLight(0xffffff, AMBIENT));
    const key = new DirectionalLight(0xffffff, 3.1);
    key.position.set(-3, 3.5, 3);
    scene.add(key);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);

    // Matériau mat d'origine du GLB conservé (rugosité 0,9, reflets très faibles).
    const materials = new Set();
    gltf.scene.traverse((o) => {
        if (o instanceof Mesh) {
            materials.add(o.material);
            // Jaune de la marque exact : couleur imposée, sans tone mapping ni reflets d'environnement.
            o.material.color = new Color(currentBrand());
            o.material.toneMapped = false;
        }
    });

    // Centre et normalise la taille : hauteur 2.4 unités.
    const box = new Box3().setFromObject(gltf.scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    gltf.scene.position.sub(center);
    const fit = 2.2 / Math.max(size.y, 0.0001);
    const pivot = new Group();
    pivot.add(gltf.scene);
    pivot.scale.setScalar(fit);
    const root = new Group();
    root.add(pivot);
    scene.add(root);

    // ---- Taille, DPR plafonné ----
    let maxDpr = MAX_DPR; // ramené à 1 si la machine rame (garde-fou plus bas)
    let halfH = 1;
    let halfW = 1;
    let narrow = false;
    function resize() {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Garde le R entier quand la zone devient étroite.
        camera.position.z = camera.aspect < 0.9 ? 7.2 / Math.max(camera.aspect, 0.55) * 0.9 : 7.2;
        camera.updateProjectionMatrix();
        halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        halfW = halfH * camera.aspect;
        narrow = camera.aspect < 0.9;
        needsRender = true;
    }

    // ---- Entrées : souris (ou inclinaison douce) et scroll ----
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollSmooth = 0;
    const onPointer = (e) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };

    // ---- Jouer avec le R : glisser pour le tourner, toucher pour un tour complet ----
    // Ce décalage s'ajoute à l'animation de scroll et revient à zéro dès qu'on défile,
    // le scénario reste donc intact.
    const area = container.closest('[data-play]');
    const drag = { id: null, x: 0, y: 0, t: 0, travel: 0, yaw: 0, pitch: 0, speed: 0, releasedAt: 0, popAt: -1000 };

    const overLogo = (e) => {
        const rect = container.getBoundingClientRect();
        const c = root.position.clone().project(camera);
        const x = rect.left + ((c.x + 1) / 2) * rect.width;
        const y = rect.top + ((1 - c.y) / 2) * rect.height;
        const radius = ((1.3 * root.scale.x) / halfH) * (rect.height / 2);
        return Math.hypot(e.clientX - x, e.clientY - y) < radius;
    };
    const onDown = (e) => {
        if (drag.id !== null || e.button > 0 || e.target.closest('a, button') || !overLogo(e)) return;
        Object.assign(drag, { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, travel: 0, speed: 0 });
        if (e.pointerType === 'mouse') {
            e.preventDefault(); // pas de sélection de texte pendant qu'on tourne
            area.style.cursor = 'grabbing';
        }
        area.setPointerCapture(e.pointerId);
    };
    const onDrag = (e) => {
        if (drag.id === null) {
            if (e.pointerType === 'mouse') area.style.cursor = overLogo(e) && !e.target.closest('a, button') ? 'grab' : '';
            return;
        }
        if (e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const dt = Math.max((e.timeStamp - drag.t) / 1000, 0.008);
        drag.yaw += dx * 0.012;
        // Au doigt, le geste vertical reste réservé au défilement de la page.
        if (e.pointerType !== 'touch') drag.pitch = MathUtils.clamp(drag.pitch + dy * 0.008, -0.9, 0.9);
        drag.speed = MathUtils.clamp((dx * 0.012) / dt, -20, 20);
        drag.travel += Math.hypot(dx, dy);
        Object.assign(drag, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    };
    const onRelease = (e) => {
        if (e.pointerId !== drag.id) return;
        drag.id = null;
        drag.releasedAt = performance.now();
        if (e.type === 'pointerup' && drag.travel < 6) {
            drag.speed = Math.PI * 6; // avec l'amortissement ci-dessous : un tour exactement
            drag.popAt = drag.releasedAt;
        } else if (e.timeStamp - drag.t > 80) {
            drag.speed = 0; // arrêté avant de lâcher : pas d'élan
        }
        area.style.cursor = '';
    };
    const events = { pointerdown: onDown, pointermove: onDrag, pointerup: onRelease, pointercancel: onRelease };
    if (area) Object.entries(events).forEach(([type, fn]) => area.addEventListener(type, fn));

    // ---- Boucle, en pause hors écran ou onglet masqué ----
    let visible = true;
    let running = false;
    let raf = 0;
    let needsRender = true;
    const t0 = performance.now();
    let last = t0;

    // Garde-fou : on mesure le coût de chaque image côté processeur (pas l'écart entre
    // deux images, que le navigateur ralentit seul quand la fenêtre est masquée).
    // Sans carte graphique, une image coûte 100 ms et plus et fige la page : on passe
    // d'abord en résolution 1x, puis on rend la main à l'image fixe.
    const slow = { samples: [], lowered: false, done: !onSlow };
    function watch(cost) {
        if (slow.done) return;
        slow.samples.push(cost);
        if (slow.samples.length < 24) return;
        const sorted = [...slow.samples].sort((a, b) => a - b);
        const median = sorted[sorted.length >> 1];
        slow.samples = [];
        if (median < 30) {
            slow.done = true;
        } else if (!slow.lowered && renderer.getPixelRatio() > 1) {
            slow.lowered = true;
            maxDpr = 1;
            resize();
        } else {
            slow.done = true;
            stop();
            onSlow();
        }
    }

    function frame(now) {
        raf = 0;
        if (!running) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const t = (now - t0) / 1000;

        // Entrée : le R tourne et se pose (1,8 s).
        const intro = reducedMotion ? 1 : easeOutExpo(Math.min(t / 1.8, 1));
        const k = 1 - Math.exp(-dt * 4);
        pointer.x += (pointer.tx - pointer.x) * k;
        pointer.y += (pointer.ty - pointer.y) * k;
        const target = reducedMotion ? 0 : MathUtils.clamp(progressRef?.current ?? 0, 0, 1);
        scrollSmooth += (target - scrollSmooth) * (1 - Math.exp(-dt * 6));
        const p = scrollSmooth;
        // Temps 1 : au centre, au-dessus des boutons. Temps 2 : sur le côté (en bas sur mobile).
        const m = smooth(0.06, 0.36, p);
        const startY = narrow ? halfH * 0.14 : halfH * 0.1;
        const startS = narrow ? 1.1 : 0.9;
        const endX = narrow ? 0 : halfW * 0.59;
        const endY = narrow ? -halfH * 0.46 : -halfH * 0.07;
        const endS = narrow ? 0.72 : 0.82;
        // Élan après le geste, puis retour face à l'écran (vite si on défile, sinon après 2,5 s).
        if (drag.id === null) {
            const scrolling = Math.abs(target - p) > 0.002;
            drag.yaw += drag.speed * dt;
            drag.speed *= Math.exp(-dt * 3);
            if (scrolling || (now - drag.releasedAt > 2500 && Math.abs(drag.speed) < 0.2)) {
                const back = 1 - Math.exp(-dt * (scrolling ? 8 : 2));
                const home = Math.round(drag.yaw / (Math.PI * 2)) * Math.PI * 2;
                drag.yaw += (home - drag.yaw) * back;
                drag.pitch -= drag.pitch * back;
                drag.speed = 0;
            }
        }
        const pop = 1 + 0.08 * Math.sin(Math.min((now - drag.popAt) / 350, 1) * Math.PI);

        const idle = reducedMotion ? 0 : t;
        root.rotation.y = (1 - intro) * -Math.PI * 1.6 + Math.sin(idle * 0.45) * 0.22 + pointer.x * 0.5 + m * Math.PI * 2 + drag.yaw;
        root.rotation.x = pointer.y * 0.22 - Math.sin(m * Math.PI) * 0.15 + drag.pitch;
        root.position.x = MathUtils.lerp(0, endX, m);
        root.position.y = MathUtils.lerp(startY, endY, m) + Math.sin(idle * 0.9) * 0.06;
        const s = (0.55 + 0.45 * intro) * MathUtils.lerp(startS, endS, m) * pop;
        root.scale.setScalar(s);

        const before = performance.now();
        renderer.render(scene, camera);
        // Les premières images (compilation des shaders) ne comptent pas.
        if (now - t0 > 600) watch(performance.now() - before);
        needsRender = false;
        schedule();
    }
    function schedule() {
        if (!raf && running) raf = requestAnimationFrame(frame);
    }
    function start() {
        if (running || !visible || document.hidden) return;
        running = true;
        last = performance.now();
        schedule();
    }
    function stop() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }

    const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        visible ? start() : stop();
    });
    io.observe(container);
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onPointer, { passive: true });
    const onBrand = (e) => {
        materials.forEach((m) => m.color.set(e.detail));
        needsRender = true;
        schedule();
    };
    window.addEventListener('brandchange', onBrand);
    resize();
    start();
    onReady?.();

    return function dispose() {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('brandchange', onBrand);
        if (area) {
            Object.entries(events).forEach(([type, fn]) => area.removeEventListener(type, fn));
            area.style.cursor = '';
        }
            gltf.scene.traverse((o) => o instanceof Mesh && o.geometry.dispose());
        materials.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
    };
}
