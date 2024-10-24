import { OrderItem, CartItem } from "@shared/types";
import { MerchItem } from "@shared/types/MerchItem";
import { TokenService } from "./TokenService";
import { RatingResponse } from "@shared/types/Rating";

/**
 * Handles order item related functionality
 */
export class OrderItemService {
    private _tokenService: TokenService = new TokenService();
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
    public async getProductById(item_id: string): Promise<OrderItem[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}orderItemById/${item_id}`, {
            method: "GET",
        });

        if (response.ok) {
            return await response.json();
        }

        console.error("Failed to fetch product details.");
        return undefined;
    }

    public async getGameGenre(item_id: string): Promise<string[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}gameGenreById/${item_id}`, {
            method: "GET",
        });

        if (response.ok) {
            return await response.json();
        }

        console.error("Failed to fetch product details.");
        return undefined;
    }

    public async getRating(item_id: number): Promise<RatingResponse[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}getRating/${item_id}`, {
            method: "GET",
        });

        if (response.ok) {
            return await response.json();
        }

        console.error("Failed to fetch product details.");
        return undefined;
    }

    public async placeRating(user_id: number, item_id: number, rating: number, review: string): Promise<void> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}placeRating`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_id: user_id,
                item_id: item_id,
                rating: rating,
                review: review
            })
        });

        if (!response.ok) {
            throw new Error("Error placing rating");
        }
    }
}

export async function addOrderItemToCart(orderItemId: number, amount: number): Promise<Response | undefined> {
    try {
        const response: Response = await fetch(`${viteConfiguration.API_URL}cart/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                orderItemId: orderItemId,
                amount: amount
            })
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
    try {
        const response: Response = await fetch(`${viteConfiguration.API_URL}cart/remove`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                orderItemId: orderItemId // Send the orderItemId in the request body
            })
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
