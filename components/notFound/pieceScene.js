// Le R en volume de la page 404. Module chargé à la demande : voir MissingPiece.jsx.
import {
    AmbientLight,
    Box3,
    Color,
    DirectionalLight,
    Group,
    MathUtils,
    Mesh,
    NeutralToneMapping,
    PerspectiveCamera,
    Scene,
    SRGBColorSpace,
    Vector3,
    WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createSlowGuard } from '@/lib/webgl';

const FILL = 0.69; // part du canvas occupée par le R : celle du R en SVG dans la pièce
const CAMERA_Z = 7.2;
const FOV = 30;

export async function createPieceScene(container, { url, onSlow }) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);

    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 0.9;
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
    camera.position.z = CAMERA_Z;
    const key = new DirectionalLight(0xffffff, 3.1);
    key.position.set(-3, 3.5, 3);
    const rim = new DirectionalLight(0xffffff, 0.5);
    rim.position.set(-3, 2.5, -2);
    scene.add(key, rim, new AmbientLight(0xffffff, 1.6));

    const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
    const materials = new Set();
    gltf.scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        materials.add(o.material);
        o.material.color = new Color(brand);
        o.material.toneMapped = false;
    });

    const box = new Box3().setFromObject(gltf.scene);
    const size = box.getSize(new Vector3());
    gltf.scene.position.sub(box.getCenter(new Vector3()));
    const visible = 2 * CAMERA_Z * Math.tan(MathUtils.degToRad(FOV / 2));
    const fit = new Group();
    fit.add(gltf.scene);
    fit.scale.setScalar((visible * FILL) / Math.max(size.x, size.y));
    const root = new Group();
    root.add(fit);
    scene.add(root);

    const lean = { x: 0, y: 0 };
    let spin = 0; // angle restant à parcourir pour finir un tour
    let settled = false;
    let dead = false;
    let raf = 0;
    let last = performance.now();
    const guard = createSlowGuard((step) => {
        if (step === 1) {
            renderer.setPixelRatio(1);
            resize();
        } else {
            onSlow?.();
        }
    });

    function resize() {
        renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
    }

    function frame(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const back = 1 - Math.exp(-dt * 6);
        lean.x -= lean.x * back;
        lean.y -= lean.y * back;
        spin -= spin * (1 - Math.exp(-dt * 4));
        const sway = settled ? 0 : Math.sin(now * 0.0009) * 0.42;
        root.rotation.y += (sway + lean.x - root.rotation.y) * back;
        root.rotation.x += (lean.y - root.rotation.x) * back;
        fit.rotation.y = spin;
        const before = performance.now();
        renderer.render(scene, camera);
        guard(performance.now() - before);
        if (dead) return; // trop lent : le garde-fou vient de tout libérer
        // Posé et immobile : plus rien à dessiner.
        const resting = settled && Math.abs(spin) < 0.002 && Math.abs(root.rotation.y) < 0.002 && Math.abs(root.rotation.x) < 0.002;
        raf = resting ? 0 : requestAnimationFrame(frame);
    }

    const wake = () => {
        if (dead || raf || document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        wake();
    };
    const onBrand = (e) => {
        materials.forEach((m) => m.color.set(e.detail));
        wake();
    };
    const observer = new ResizeObserver(() => {
        resize();
        wake();
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    resize();
    observer.observe(container);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('brandchange', onBrand);
    wake();

    return {
        lean(dx, dy) {
            lean.x = MathUtils.clamp(lean.x + dx * 0.025, -0.9, 0.9);
            lean.y = MathUtils.clamp(lean.y + dy * 0.02, -0.6, 0.6);
            wake();
        },
        spin() {
            spin -= Math.PI * 2;
            wake();
        },
        settle() {
            settled = true;
            spin -= Math.PI * 2;
            wake();
        },
        dispose() {
            cancelAnimationFrame(raf);
            dead = true;
            observer.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('brandchange', onBrand);
            gltf.scene.traverse((o) => o instanceof Mesh && o.geometry.dispose());
            materials.forEach((m) => m.dispose());
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}
