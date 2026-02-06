
export const decodeJwt = (token: string): any => {
    try {
        const payload = token.split('.')[1];
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (error) {
        return null;
    }
};

export const getTokenExpiry = (token: string): number | null => {
    const decoded = decodeJwt(token);
    return decoded && decoded.exp ? decoded.exp * 1000 : null;
};

export const isTokenExpiringSoon = (token: string, thresholdMs: number = 60000): boolean => {
    const expiry = getTokenExpiry(token);
    if (!expiry) return true; // Treat as expiring if invalid/no expiry

    const now = Date.now();
    return expiry - now <= thresholdMs;
};
