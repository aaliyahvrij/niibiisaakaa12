import { UserLoginFormModel } from "@shared/formModels/UserLoginFormModel";
import { UserRegisterFormModel } from "@shared/formModels/UserRegisterFormModel";
import { TokenService } from "./TokenService";
import { UserHelloResponse } from "@shared/responses/UserHelloResponse";

const headers: { "Content-Type": string } = {
    "Content-Type": "application/json",
};

/**
 * Handles user related functionality
 */
export class UserService {
    private _tokenService: TokenService = new TokenService();

    /**
     * Handles user login
     *
     * @param formData - Data to use during login
     *
     * @returns `true` when successful, otherwise `false`.
     */
    public async login(formData: UserLoginFormModel): Promise<{ success: boolean, message?: string }> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}users/login`, {
            method: "post",
            headers: headers,
            body: JSON.stringify(formData),
        });
    
        if (!response.ok) {
            const errorResponse: { message: string } = await response.json(); // Voeg type-annotatie toe hier
            console.error("Login failed:", errorResponse.message);
    
            return { success: false, message: errorResponse.message };
        }
    
        const json: { token: string | undefined } = await response.json();
    
        if (json.token) {
            this._tokenService.setToken(json.token);
            return { success: true };
        }
    
        return { success: false, message: "Unknown error occurred" };
    }
    
    
    public async register(formData: UserRegisterFormModel): Promise<boolean> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}users/register`, {
            method: "post",
            headers: headers,
            body: JSON.stringify(formData),
        });
    
        if (!response.ok) {
            console.error("Registration failed:", response.statusText); // Verwijder de uitgebreide error logging
            return false;
        }
    
        return true;
    }
    

    /**
     * Handles user logout
     *
     * @returns `true` when successful, otherwise `false`.
     */
    public async logout(): Promise<boolean> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return false;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/logout`, {
            method: "get",
            headers: { ...headers, authorization: token },
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Logout failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            return false;
        }

        this._tokenService.removeToken(); // Zorg ervoor dat het token wordt verwijderd bij succesvol uitloggen
        return true;
    }

    /**
     * Handles user welcome message containing user and cart data. Requires a valid token.
     *
     * @returns Object with user and cart data when successful, otherwise `undefined`.
     */
    public async getWelcome(): Promise<UserHelloResponse | undefined> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return undefined;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/hello`, {
            method: "get",
            headers: { ...headers, authorization: token },
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Fetching welcome data failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            return undefined;
        }

        return (await response.json()) as UserHelloResponse;
    }

    /**
     * Handles adding an order item to the cart of the current user. Requires a valid token.
     *
     * @returns Current number of order items in the cart when successful, otherwise `false`.
     */
    public async addOrderItemToCart(id: number): Promise<number | undefined> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return undefined;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/cart/${id}`, {
            method: "post",
            headers: { ...headers, authorization: token },
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Adding item to cart failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            return undefined;
        }

        return (await response.json()) as number;
    }
}
