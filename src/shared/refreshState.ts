export let globalRefreshPromise: Promise<any> | null = null;

export const setGlobalRefreshPromise = (promise: Promise<any> | null) => {
    globalRefreshPromise = promise;
};

export const getGlobalRefreshPromise = () => {
    return globalRefreshPromise;
};
