// Loader de première arrivée sur l'accueil (voir components/layout/Loader.jsx).
// L'état vit sur <html data-loader="play">, posé avant le premier affichage par LOADER_BOOT.

export const LOADER_DONE = 'loader:done';

// Exécuté dans <head> : sans JavaScript, rien n'est posé et la page s'affiche normalement.
// Joue seulement si la visite commence sur l'accueil, une fois par visite (sessionStorage),
// jamais en mouvement réduit. Un clic, un toucher, une touche ou un défilement le passe,
// même avant que React soit prêt ; et si React tarde, la page est rendue sans lui.
export const LOADER_BOOT = `(function(){try{
var d=document.documentElement;
if(sessionStorage.getItem('loader'))return;
sessionStorage.setItem('loader','1');
if(location.pathname!=='/'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var skips=['click','keydown','wheel','touchmove'];
var end=function(){
skips.forEach(function(t){removeEventListener(t,end,true)});
if(!d.getAttribute('data-loader'))return;
d.removeAttribute('data-loader');
dispatchEvent(new Event('${LOADER_DONE}'))};
d.setAttribute('data-loader','play');
skips.forEach(function(t){addEventListener(t,end,{capture:true,passive:true})});
setTimeout(function(){if(!window.__loaderStarted)end()},2500);
setTimeout(end,8000);
}catch(e){}})();`;

export const isLoaderPlaying = () => document.documentElement.getAttribute('data-loader') === 'play';

export function subscribeLoader(callback) {
    window.addEventListener(LOADER_DONE, callback);
    return () => window.removeEventListener(LOADER_DONE, callback);
}
