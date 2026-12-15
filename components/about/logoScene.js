// Scène three.js du logo « R » (hero de la page À propos).
// Module chargé à la demande, jamais côté serveur : voir HeroLogo3D.jsx.
import {
    ACESFilmicToneMapping,
    Box3,
    Color,
    DirectionalLight,
    Group,
    MathUtils,
    Mesh,
    MeshStandardMaterial,
    PerspectiveCamera,
    PMREMGenerator,
    Scene,
    SRGBColorSpace,
    Vector3,
    WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MAX_DPR = 1.75;
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export async function createLogoScene(container, { url, color = '#e9b44c', reducedMotion = false, onReady }) {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    // Reflets doux (PBR) + une lumière de rebord chaude pour dessiner la silhouette.
    const pmrem = new PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    const rim = new DirectionalLight(0xffe2a8, 2.4);
    rim.position.set(-3, 2.5, -2);
    scene.add(rim);
    const key = new DirectionalLight(0xffffff, 1.6);
    key.position.set(2.5, 3, 4);
    scene.add(key);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);

    const material = new MeshStandardMaterial({
        color: new Color(color),
        metalness: 0.92,
        roughness: 0.3,
        envMapIntensity: 1.15,
    });
    gltf.scene.traverse((o) => {
        if (o instanceof Mesh) o.material = material;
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
    function resize() {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Garde le R entier quand la zone devient étroite.
        camera.position.z = camera.aspect < 0.9 ? 7.2 / Math.max(camera.aspect, 0.55) * 0.9 : 7.2;
        camera.updateProjectionMatrix();
        needsRender = true;
    }

    // ---- Entrées : souris (ou inclinaison douce) et scroll ----
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollP = 0;
    let scrollSmooth = 0;
    const onPointer = (e) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
        const h = container.parentElement?.clientHeight || window.innerHeight;
        scrollP = MathUtils.clamp(window.scrollY / h, 0, 1);
        needsRender = true;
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
        scrollSmooth += (scrollP - scrollSmooth) * (1 - Math.exp(-dt * 5));

        const idle = reducedMotion ? 0 : t;
        root.rotation.y = (1 - intro) * -Math.PI * 1.6 + Math.sin(idle * 0.45) * 0.22 + pointer.x * 0.5 + scrollSmooth * Math.PI * 1.1;
        root.rotation.x = pointer.y * 0.22 - scrollSmooth * 0.2;
        root.position.y = Math.sin(idle * 0.9) * 0.06 - scrollSmooth * 0.5;
        const s = (0.55 + 0.45 * intro) * (1 - scrollSmooth * 0.3);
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
    window.addEventListener('scroll', onScroll, { passive: true });
    resize();
    onScroll();
    start();
    onReady?.();

    return function dispose() {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', onScroll);
        gltf.scene.traverse((o) => o instanceof Mesh && o.geometry.dispose());
        material.dispose();
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
    };
}
