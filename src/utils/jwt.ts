export function isJwtExpired(token: string): boolean {
    try {
        const [, payload] = token.split(".");
        const { exp } = JSON.parse(atob(payload));
        return typeof exp === "number" ? exp * 1000 < Date.now() : true;
    } catch {
        return true;
    }
}