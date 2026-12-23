/** Une source en panne ne doit pas empêcher d'afficher l'autre. */
export const settle = (promise) =>
    promise.then(
        (value) => ({ status: 'ok', value }),
        () => ({ status: 'error' }),
    );
