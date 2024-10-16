import { OrderItem, CartItem } from "@shared/types";
import { MerchItem } from "@shared/types/MerchItem";
import { TokenService } from "./TokenService";

const tokenService: TokenService = new TokenService();
/**
 * Handles order item related functionality
 */
export class OrderItemService {
    /**
     * Get all order items
     *
     * @returns A list of all order items when successful, otherwise `undefined`.
     */
    public async getAll(): Promise<OrderItem[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}orderItems`, {
            method: "get",
        });

        if (!response.ok) {
            console.error(response);

            return undefined;
        }

        return (await response.json()) as OrderItem[];
    }

    /**
     * Get a single order item using the id
     *
     * @returns A list of all order items when successful, otherwise `undefined`.
     */
    // Voorbeeld in OrderItemService
    public async getProductById(item_id: string): Promise<OrderItem[] | undefined> {
        const authToken: string | undefined = tokenService.getToken();
        const response: Response = await fetch(`http://localhost:3001/orderItemById/${item_id}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${authToken}`,
            },
        });
        if (response.ok) {
            return await response.json();
        }
        console.error("Failed to fetch product details.");
        return undefined;
    }
}
export async function addOrderItemToCart(orderItemId: number, amount: number): Promise<Response | undefined> {
    try {
        const response: Response = await fetch(`${viteConfiguration.API_URL}cart/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                orderItemId: orderItemId,
                amount: amount,
            }),
        });

        if (!response.ok) {
            console.error("Failed to add order item to cart:", response);
            return undefined;
        }

        return response;
    } catch (error) {
        console.error("Error in addOrderItemToCart:", error);
        return undefined;
    }
}
export async function removeOrderItemToCart(orderItemId: number): Promise<Response | undefined> {
    if (!orderItemId) {
        console.error("Invalid order item ID");
        return undefined;
    }

    try {
        const response: Response = await fetch(`${viteConfiguration.API_URL}cart/remove`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                orderItemId: orderItemId, // Send the orderItemId in the request body
            }),
        });

        if (!response.ok) {
            console.error("Failed to remove order item from cart:", response);
            return undefined;
        }

        return response;
    } catch (error) {
        console.error("Error in removeOrderItemToCart:", error);
        return undefined;
    }
}
export class FetchOrderService {
    private _tokenService: TokenService = new TokenService();

    /**
     * Fetches cart items from the server.
     * 
     * @returns {Promise<CartItem[]>} - A promise that resolves to an array of cart items.
     */
    public async fetchCartItems(): Promise<CartItem[]> { // Vervang 'CartItem' door de juiste type definitie
        const authToken: string | undefined = this._tokenService.getToken(); // Verkrijg de token via de TokenService

        try {
            const response: Response = await fetch(`${viteConfiguration.API_URL}api/cart`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}` // Gebruik de token van de TokenService
                }
            });

            if (!response.ok) {
                console.error("Failed to fetch cart items");
                return []; // Return an empty array if the response is not OK
            }

            const cartItems: CartItem[] = await response.json(); // Vervang 'any' door 'CartItem'
            return cartItems; // Return the fetched cart items

        } catch (error) {
            console.error("Error fetching cart items:", error);
            return []; // Return an empty array if an error occurs
        }
    }
}


/**
 * Handles merch item related functionality
 */
export class MerchItemService {
    /**
     * Get all merch items
     *
     * @returns A list of all merch items when successful, otherwise `undefined`.
     */
    public async getAllMerch(): Promise<MerchItem[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}orderItems/merchItems`, {
            method: "get",
        });

        if (!response.ok) {
            console.error(response);

            return undefined;
        }

        return (await response.json()) as MerchItem[];
    }
}

export class CartService {
    private _cart: CartItem[] = []; // Holds the cart items

    public getCart(): CartItem[] {
        return this._cart;
    }

    public adjustItemCount(itemId: number, action: "increment" | "decrement"): void {
        const existingItemIndex: number = this._cart.findIndex((item) => item.id === itemId);
        console.log(this._cart);
        if (action === "increment") {
            if (existingItemIndex >= 0) {
                this._cart[existingItemIndex].amount += 1; // Increment count
            } else {
                this._cart.push({ id: itemId, amount: 1 }); // Add new item
            }
        } else if (action === "decrement") {
            if (existingItemIndex >= 0) {
                if (this._cart[existingItemIndex].amount > 1) {
                    this._cart[existingItemIndex].amount -= 1; // Decrement the count
                } else {
                    this._cart.splice(existingItemIndex, 1); // Remove item if amount is 0
                }
            }
        }
    }
}

export async function addItemToCart(itemId: number, amount: number): Promise<Response | undefined> {
    const authToken: string | undefined = tokenService.getToken(); // Get the stored token from your authentication service

    try {
        const response: Response = await fetch(`${viteConfiguration.API_URL}cart/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
                itemId: itemId,
                amount: amount,
            }),
        });

        if (!response.ok) {
            console.error("Failed to add item to cart:", response);
            return undefined;
        }

        return response;
    } catch (error) {
        console.error("Error in addItemToCart:", error);
        return undefined;
    }
}
