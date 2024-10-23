/**
 * Handles token related functionality
 */
export class TokenService {
    private readonly tokenKey = "token";
    /**
     * Store the current JWT token in local storage
     * 
     * @param token The current JWT token
     */
    public setToken(token: string): void {
        localStorage.setItem("token", token);
    }

    /**
     * Retrieve the stored JWT token from local storage
     * 
     * @returns JWT token when successful, otherwise `undefined`.
     */
    public getToken(): string | undefined {
        return localStorage.getItem(this.tokenKey) || undefined;  // Haal de token uit localStorage
    }

    /**
     * Remove the JWT token from local storage
     */
    public removeToken(): void {
        return localStorage.removeItem("token");
    }
}
