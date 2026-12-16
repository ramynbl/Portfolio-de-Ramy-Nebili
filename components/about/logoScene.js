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
const BRAND = '#e9b44c'; // = --brand (globals.css)
const smooth = (a, b, x) => {
    const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// progressRef.current : avancement 0 à 1 du hero épinglé (écrit par PinnedHero au scroll).
export async function createLogoScene(container, { url, progressRef, reducedMotion = false, onReady }) {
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
            o.material.color = new Color(BRAND);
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
    let halfH = 1;
    let halfW = 1;
    let narrow = false;
    function resize() {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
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

    // ---- Boucle, en pause hors écran ou onglet masqué ----
    let visible = true;
    let running = false;
    let raf = 0;
    let needsRender = true;
    const t0 = performance.now();
    let last = t0;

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
        const idle = reducedMotion ? 0 : t;
        root.rotation.y = (1 - intro) * -Math.PI * 1.6 + Math.sin(idle * 0.45) * 0.22 + pointer.x * 0.5 + m * Math.PI * 2;
        root.rotation.x = pointer.y * 0.22 - Math.sin(m * Math.PI) * 0.15;
        root.position.x = MathUtils.lerp(0, endX, m);
        root.position.y = MathUtils.lerp(startY, endY, m) + Math.sin(idle * 0.9) * 0.06;
        const s = (0.55 + 0.45 * intro) * MathUtils.lerp(startS, endS, m);
        root.scale.setScalar(s);

        renderer.render(scene, camera);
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
    resize();
    start();
    onReady?.();

    return function dispose() {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pointermove', onPointer);
            gltf.scene.traverse((o) => o instanceof Mesh && o.geometry.dispose());
        materials.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
    };
}
