import { Renderer, Program, Mesh, Triangle, Texture, Flowmap, Vec2 } from 'ogl';
import { createSlowGuard, hasFastWebGL } from '@/lib/webgl';

/*
 * Rendu WebGL de la vitrine des projets (ogl) :
 *  - chaque projet est une texture (image ou vidéo) en plein écran, recadrée « cover » ;
 *  - passage d'un projet à l'autre : une ligne balaie l'écran de bas en haut,
 *    l'image qui part se pixelise, la suivante se reconstruit ;
 *  - au survol, la souris laisse une traînée liquide qui déforme l'image, sans couleur ajoutée.
 */

const vertex = /* glsl */ `
    attribute vec2 uv;
    attribute vec2 position;
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position, 0.0, 1.0);
    }
`;

const fragment = /* glsl */ `
    precision highp float;

    uniform sampler2D tFrom;
    uniform sampler2D tTo;
    uniform sampler2D tFlow;
    uniform vec4 uFromCrop;
    uniform vec4 uToCrop;
    uniform float uProgress;
    uniform float uPixel;
    uniform float uTrail;

    varying vec2 vUv;

    // Recadrage « cover » : xy = part de la texture visible, zw = centre de la fenêtre.
    vec2 cover(vec2 uv, vec4 crop) {
        return (uv - 0.5) * crop.xy + crop.zw;
    }

    vec2 pixelate(vec2 uv, float size) {
        return size <= 0.0005 ? uv : (floor((uv - 0.5) / size) + 0.5) * size + 0.5;
    }

    void main() {
        vec3 flow = texture2D(tFlow, vUv).rgb;
        // La traînée pousse l'image dans le sens du mouvement, comme un liquide.
        vec2 uv = vUv - flow.xy * 0.035 * uTrail;

        // Ligne de balayage qui monte du bas vers le haut.
        float sweep = uProgress * 1.2 - 0.1;
        float edge = uPixel * 3.0;
        float reveal = 1.0 - smoothstep(sweep - edge, sweep + edge, uv.y);

        float fromPixel = uPixel * smoothstep(0.0, 0.6, uProgress);
        float toPixel = uPixel * (1.0 - smoothstep(0.4, 1.0, uProgress));

        vec3 from = texture2D(tFrom, cover(pixelate(uv, fromPixel), uFromCrop)).rgb;
        vec3 to = texture2D(tTo, cover(pixelate(uv, toPixel), uToCrop)).rgb;

        vec3 color = mix(from, to, reveal);

        gl_FragColor = vec4(color, 1.0);
    }
`;

export default class ShowcaseRenderer {
    /**
     * @param {HTMLElement} container élément qui reçoit le canvas
     * @param {(HTMLImageElement|HTMLVideoElement)[]} sources un média par projet
     * @param {{ trail: boolean, pointerTarget?: HTMLElement, fadeIn?: boolean, onSlow?: () => void }} options
     *   pointerTarget : élément qui écoute la souris (par défaut le conteneur), utile quand
     *   du texte est posé par-dessus ; fadeIn : canvas invisible tant que l'image n'est pas prête ;
     *   onSlow : appelé si le rendu reste trop lent, même en basse résolution (l'appelant détruit).
     */
    constructor(container, sources, { trail = true, pointerTarget = container, fadeIn = false, onSlow } = {}) {
        // Sans vraie carte graphique, chaque image coûterait 100 à 200 ms : l'appelant garde les médias HTML.
        if (!hasFastWebGL()) throw new Error('WebGL logiciel');
        this.container = container;
        this.sources = sources;
        this.trailEnabled = trail;
        this.current = 0;
        this.target = 0;
        this.progress = 0;
        this.animating = false;
        this.raf = 0;

        this.renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 2), alpha: false });
        this.gl = this.renderer.gl;
        this.gl.clearColor(0, 0, 0, 1);
        this.gl.canvas.setAttribute('aria-hidden', 'true');
        if (fadeIn) {
            this.gl.canvas.style.opacity = '0';
            this.gl.canvas.style.transition = 'opacity 0.4s ease';
        }
        this.fadeIn = fadeIn;
        container.appendChild(this.gl.canvas);

        this.textures = sources.map(
            (el) => new Texture(this.gl, { generateMipmaps: false, minFilter: this.gl.LINEAR })
        );

        this.flowmap = new Flowmap(this.gl, { falloff: 0.22, dissipation: 0.94, size: 256 });
        this.mouse = new Vec2(-1);
        this.velocity = new Vec2();
        this.lastMouse = new Vec2();
        this.lastTime = 0;

        this.program = new Program(this.gl, {
            vertex,
            fragment,
            uniforms: {
                tFrom: { value: this.textures[0] },
                tTo: { value: this.textures[0] },
                tFlow: this.flowmap.uniform,
                uFromCrop: { value: [1, 1, 0.5, 0.5] },
                uToCrop: { value: [1, 1, 0.5, 0.5] },
                uProgress: { value: 0 },
                uPixel: { value: 0.045 },
                uTrail: { value: trail ? 1 : 0 },
            },
        });
        this.mesh = new Mesh(this.gl, { geometry: new Triangle(this.gl), program: this.program });

        this.onResize = this.resize.bind(this);
        this.onMove = this.move.bind(this);
        window.addEventListener('resize', this.onResize);
        this.pointerTarget = pointerTarget;
        if (trail) pointerTarget.addEventListener('pointermove', this.onMove);
        this.resize();
        // Machine trop lente : d'abord la résolution baisse, puis le rendu s'arrête (onSlow).
        this.checkCost = createSlowGuard((step) => {
            if (step === 1 && this.renderer.dpr > 1) {
                this.renderer.dpr = 1;
                this.resize();
                return;
            }
            this.pause();
            onSlow?.();
        });
        this.loop = this.loop.bind(this);
        this.raf = requestAnimationFrame(this.loop);
    }

    /** Met le rendu en pause (hors écran) et le relance. */
    pause() {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
    }

    resume() {
        if (!this.raf) this.raf = requestAnimationFrame(this.loop);
    }

    resize() {
        const { clientWidth: w, clientHeight: h } = this.container;
        this.renderer.setSize(w, h);
        this.aspect = w / h;
        this.flowmap.aspect = this.aspect;
    }

    move(e) {
        const rect = this.container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.mouse.set(x / rect.width, 1 - y / rect.height);
        const now = performance.now();
        if (!this.lastTime) {
            this.lastTime = now;
            this.lastMouse.set(x, y);
        }
        const delta = Math.max(14, now - this.lastTime);
        this.velocity.set((x - this.lastMouse.x) / delta, (y - this.lastMouse.y) / delta);
        this.velocity.needsUpdate = true;
        this.lastMouse.set(x, y);
        this.lastTime = now;
    }

    /**
     * Recadrage « cover » : part visible de la texture et centre de la fenêtre.
     * `data-focus` (0 à 1) garde l'appareil dans le cadre quand l'écran est étroit.
     */
    cropFor(el) {
        if (!el) return [1, 1, 0.5, 0.5];
        const w = el.videoWidth || el.naturalWidth || 16;
        const h = el.videoHeight || el.naturalHeight || 9;
        const media = w / h;
        const [sx, sy] = media > this.aspect ? [this.aspect / media, 1] : [1, media / this.aspect];
        const focus = parseFloat(el.dataset.focus ?? '0.5');
        const cx = Math.min(1 - sx / 2, Math.max(sx / 2, focus));
        return [sx, sy, cx, 0.5];
    }

    /** Lance la transition vers le projet `index`. */
    goTo(index) {
        if (index === this.target) return;
        // Pendant une transition, on repart de l'image qui arrivait, jamais de l'ancienne.
        this.from = this.animating ? this.target : this.current;
        this.target = index;
        this.progress = 0;
        this.animating = true;
        this.start = performance.now();
    }

    syncTexture(i) {
        const el = this.sources[i];
        const ready = el.tagName === 'VIDEO' ? el.readyState >= 2 : el.complete && el.naturalWidth > 0;
        if (!ready) return false;
        if (this.textures[i].image !== el) this.textures[i].image = el;
        if (el.tagName === 'VIDEO') this.textures[i].needsUpdate = true;
        return true;
    }

    loop(t) {
        this.raf = requestAnimationFrame(this.loop);

        const DURATION = 950;
        if (this.animating) {
            const p = Math.min(1, (performance.now() - this.start) / DURATION);
            // Courbe douce en entrée et en sortie.
            this.progress = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            if (p >= 1) {
                this.animating = false;
                this.current = this.target;
                this.progress = 0;
            }
        }

        const fromIndex = this.animating ? this.from : this.current;
        const toIndex = this.animating ? this.target : this.current;
        // En quittant la page, React retire les médias juste avant l'arrêt du rendu : on saute cette image.
        if (!this.sources[fromIndex] || !this.sources[toIndex]) return;
        const fromReady = this.syncTexture(fromIndex);
        const toReady = this.syncTexture(toIndex);
        if (this.fadeIn && !(fromReady && toReady)) return;

        const u = this.program.uniforms;
        u.tFrom.value = this.textures[fromIndex];
        u.tTo.value = this.textures[toIndex];
        u.uFromCrop.value = this.cropFor(this.sources[fromIndex]);
        u.uToCrop.value = this.cropFor(this.sources[toIndex]);
        u.uProgress.value = this.animating ? this.progress : 1;

        if (this.trailEnabled) {
            if (!this.velocity.needsUpdate) {
                this.mouse.set(-1);
                this.velocity.set(0);
            }
            this.velocity.needsUpdate = false;
            this.flowmap.mouse.copy(this.mouse);
            this.flowmap.velocity.lerp(this.velocity, this.velocity.len() ? 0.5 : 0.1);
            this.flowmap.update();
        }

        const before = performance.now();
        this.renderer.render({ scene: this.mesh });
        this.checkCost(performance.now() - before);
        if (this.fadeIn && this.gl.canvas.style.opacity === '0') this.gl.canvas.style.opacity = '1';
    }

    destroy() {
        cancelAnimationFrame(this.raf);
        window.removeEventListener('resize', this.onResize);
        this.pointerTarget.removeEventListener('pointermove', this.onMove);
        this.gl.getExtension('WEBGL_lose_context')?.loseContext();
        this.gl.canvas.remove();
    }
}
