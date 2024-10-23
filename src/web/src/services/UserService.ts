import { UserLoginFormModel } from "@shared/formModels/UserLoginFormModel";
import { UserRegisterFormModel } from "@shared/formModels/UserRegisterFormModel";
import { TokenService } from "./TokenService";
import { UserHelloResponse } from "@shared/responses/UserHelloResponse";
import { UserData } from "@shared/types";
import { UserData } from "@shared/types";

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

        const json: any = await response.json(); // Lees de response body één keer

        if (!response.ok) {
            console.error("Login failed:", json.message);
            return { success: false, message: json.message };
            console.error("Login failed:", json.message);
            return { success: false, message: json.message };
        }

        if (json.token) {
            console.log("Storing token:", json.token); // Log de token
            console.log("Storing token:", json.token); // Log de token
            this._tokenService.setToken(json.token);
            return { success: true };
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
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Logout failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            return false;
        }

        this._tokenService.removeToken(); // Zorg ervoor dat het token wordt verwijderd bij succesvol uitloggen
        this._tokenService.removeToken(); // Zorg ervoor dat het token wordt verwijderd bij succesvol uitloggen
        return true;
    }

    /**
     * Handles user welcome message containing user and cart data. Requires a valid token.
     *
     * @returns Object with user and cart data when successful, otherwise `undefined`.
     */
    public async getWelcome(): Promise<UserHelloResponse | undefined> {
        const token: string | undefined = this._tokenService.getToken(); // Haal de token op

        if (!token) {
            console.error("No token found"); // Log als er geen token is
            console.error("No token found"); // Log als er geen token is
            return undefined;
        }

        console.log("Using token:", token); // Log de token die wordt gebruikt

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/hello`, {
            method: "get",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`, // Voeg de token toe aan de Authorization header
            },
        });
    
        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json();
            console.error("Fetching welcome data failed:", errorResponse.message || response.statusText);
            const errorResponse: { message?: string } = await response.json();
            console.error("Fetching welcome data failed:", errorResponse.message || response.statusText);
            return undefined;
        }
    
        return (await response.json()) as UserHelloResponse;
    }
    
    

    /**
     * Handles adding an order item to the cart of the current user. Requires a valid token.
     *
     * @returns Current number of order items in the cart when successful, otherwise `false`.
     */
    public async addOrderItemToCart(user_id: number): Promise<number | undefined> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return undefined;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/cart/${user_id}`, {
            method: "post",
            headers: { ...headers, authorization: token },
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Adding item to cart failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            const errorResponse: { message?: string } = await response.json(); // Voeg type annotatie toe
            console.error("Adding item to cart failed:", errorResponse.message || response.statusText); // Gebruik dubbele aanhalingstekens
            return undefined;
        }

        return (await response.json()) as number;
    }

    public async getUserInfo(): Promise<UserData | undefined> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return undefined;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/info`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json();
            console.error("Fetching user info failed:", errorResponse.message || response.statusText);
            return undefined;
        }

        const userInfo: UserData = (await response.json()) as UserData;

        if (userInfo && userInfo.user_id) {
            console.log("User ID:", userInfo.user_id); // Log the user ID
        }

        return (await response.json()) as UserData;
    }

    // Voeg deze methode toe om gebruikersinformatie bij te werken
    public async updateUserInfo(updateData: {
        name?: string;
        email?: string;
        password?: string;
        street?: string;
        housenumber?: string;
        country?: string;
        birthday?: string;
        gender?: string;
    }): Promise<boolean> {
        const token: string | undefined = this._tokenService.getToken();

        if (!token) {
            return false;
        }

        const response: Response = await fetch(`${viteConfiguration.API_URL}users/info`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(updateData),
        });

        if (!response.ok) {
            const errorResponse: { message?: string } = await response.json();
            console.error("Updating user info failed:", errorResponse.message || response.statusText);
            return false;
        }

        return true;
    }
}
