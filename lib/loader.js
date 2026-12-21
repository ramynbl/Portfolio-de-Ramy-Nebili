// Loader de première arrivée sur l'accueil (voir components/layout/Loader.jsx).
// L'état vit sur <html data-loader> : « play » (première arrivée, posé avant le premier affichage
// par LOADER_BOOT) ou « transit » (le R vole vers la barre pendant PageTransition).

export const LOADER_DONE = 'loader:done';

// Exécuté dans <head> : sans JavaScript, rien n'est posé et la page s'affiche normalement.
// Joue seulement si la visite commence sur l'accueil, une fois par visite (sessionStorage),
// jamais en mouvement réduit. Il ne se passe pas : molette, toucher et touches de défilement
// sont retenus le temps qu'il joue (la barre de défilement reste, rien ne bouge).
// Si React tarde, la page est rendue sans lui (2,5 s) ; quoi qu'il arrive, il s'arrête à 8 s.
export const LOADER_BOOT = `(function(){try{
var d=document.documentElement;
if(sessionStorage.getItem('loader'))return;
sessionStorage.setItem('loader','1');
if(location.pathname!=='/'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var keys=/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/;
var hold=function(e){if(e.type!=='keydown'||keys.test(e.key))e.preventDefault()};
var types=['wheel','touchmove','keydown'];
var end=function(){
types.forEach(function(t){removeEventListener(t,hold,{capture:true})});
if(d.getAttribute('data-loader')!=='play')return;
d.removeAttribute('data-loader');
dispatchEvent(new Event('${LOADER_DONE}'))};
d.setAttribute('data-loader','play');
types.forEach(function(t){addEventListener(t,hold,{capture:true,passive:false})});
addEventListener('${LOADER_DONE}',end);
setTimeout(function(){if(!window.__loaderStarted)end()},2500);
setTimeout(end,8000);
}catch(e){}})();`;

export const isLoaderPlaying = () => document.documentElement.getAttribute('data-loader') === 'play';
// Le texte et le portrait de l'accueil attendent, au loader comme à la transition.
export const isHeroWaiting = () => document.documentElement.hasAttribute('data-loader');

export function endLoader() {
    document.documentElement.removeAttribute('data-loader');
    window.dispatchEvent(new Event(LOADER_DONE));
}

// Déplacement qui amène un logo (rect `from`) exactement sur un autre (rect `to`).
export const flyTo = (from, to) =>
    `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;

// clip-path qui réduit un aplat plein écran (w × h) au rectangle `to`.
export const insetTo = (to, w, h) =>
    `inset(${[to.top, w - to.right, h - to.bottom, to.left].map((v) => `${Math.max(v, 0)}px`).join(' ')})`;

export function subscribeLoader(callback) {
    window.addEventListener(LOADER_DONE, callback);
    return () => window.removeEventListener(LOADER_DONE, callback);
}
