import { OrderItem, CartItem } from "@shared/types";
import { MerchItem } from "@shared/types/MerchItem";
import { TokenService } from "./TokenService";
import { RatingResponse } from "@shared/types/Rating";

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

export class removeOrderItemFunction {
    private _tokenService: TokenService = new TokenService(); 
   
    public async removeOrderItemToCart(cartItemId: number): Promise<Response | undefined> {
        const authToken: string | undefined = this._tokenService.getToken(); 
        
        // Log the token and the cart item ID
        console.log("Authorization token:", authToken);
        console.log("Sending cart item ID:", cartItemId);
        
        if (!cartItemId) {
            console.error("Invalid cart item ID");
            return undefined;
        }
    
        try {
            const response: Response = await fetch(`${viteConfiguration.API_URL}cart/remove`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    cartItemId: cartItemId, // Send the cartItemId in the request body
                }),
            });
    
            if (!response.ok) {
                console.error("Failed to remove cart item:", response);
                return undefined;
            }
    
            return response;
        } catch (error) {
            console.error("Error in removeCartItem:", error);
            return undefined;
        }
    }
}
/**
 * FetchOrderService class demonstrates object-oriented programming (OOP) principles by encapsulating
 * functionality related to fetching cart items. Encapsulation ensures that related properties and methods
 * are grouped within this class.
 */
export class FetchOrderService {
    // Private property: An instance of TokenService to handle authentication tokens.
    private _tokenService: TokenService = new TokenService(); 

    /**
     * Fetches cart items from the server.
     *
     * @returns {Promise<CartItem[]>} - A promise that resolves to an array of cart items.
     *                                'CartItem[]' represents an array of objects adhering to the 'CartItem' type.
     */
    public async fetchCartItems(): Promise<CartItem[]> { 
        // Retrieve the token from TokenService. The type is 'string | undefined' because the token may be absent.
        const authToken: string | undefined = this._tokenService.getToken(); 

        try {
            // Make a 'GET' request to the server to fetch cart items.
            const response: Response = await fetch(`${viteConfiguration.API_URL}api/cart`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}` // Use the token retrieved from TokenService.
                }
            });

            // If the response is not successful (status code not in the 200-299 range), log an error.
            if (!response.ok) {
                console.error("Failed to fetch cart items");
                return []; // Return an empty array if the request was not successful.
            }

            // Parse the response data as an array of 'CartItem' objects.
            const cartItems: CartItem[] = await response.json(); 
            return cartItems; // Return the fetched array of cart items.

        } catch (error) {
            // Log any errors encountered during the fetch request.
            console.error("Error fetching cart items:", error);
            return []; // Return an empty array if an error occurred.
        }
    }
    
    
    public async fetchShippingInfo(): Promise<any> {
        const authToken: string | undefined = this._tokenService.getToken(); 
        try {
            const response: Response = await fetch(`${viteConfiguration.API_URL}api/shipping`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch shipping info");
            }

            const shippingData: string = await response.json();
            return shippingData;
        } catch (error) {
            console.error("Error fetching shipping info:", error);
            throw error;
        }
    }

    public async updateCartItemQuantity(cartId: number, itemId: number, quantity: number): Promise<void> {
        const authToken: string | undefined = this._tokenService.getToken();
    
        try {
            const response: Response = await fetch(`${viteConfiguration.API_URL}cart/item`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },
                body: JSON.stringify({ cartId, itemId, quantity })
            });
    
            if (!response.ok) {
                throw new Error("Failed to update item quantity");
            }
    
            const updatedItem: any = await response.json();
            console.log("Item updated successfully:", updatedItem);
        } catch (error) {
            console.error("Error updating item quantity:", error);
        }
    }

    public async handlePurchase(): Promise<void> {
        // Assuming you will need to send the request to your backend to handle the purchase
        try {
            const authToken: string | undefined = this._tokenService.getToken();
            const response: Response = await fetch(`${viteConfiguration.API_URL}api/purchase`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },
                body: JSON.stringify({  })
            });
    
            if (!response.ok) {
                throw new Error("Failed to process the purchase");
            }
    
            const result:any = await response.json();
            console.log("Purchase successful:", result);
            // Add logic to handle successful purchase (e.g., update UI, clear cart)
    
        } catch (error) {
            console.error("Error during purchase:", error);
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
        const response: Response = await fetch(`${viteConfiguration.API_URL}merchItems`, {
            method: "get",
        });

        if (!response.ok) {
            console.error(response);

            return undefined;
        }

        return (await response.json()) as MerchItem[];
    }

    public async getMerchByCategoryAndPrice(category: string, priceValue: number): Promise<MerchItem[]> {
        const response: Response = await fetch(
            `${viteConfiguration.API_URL}merchItems?category=${category}&priceValue=${priceValue}`,
            {
                method: "get",
            }
        );

        if (!response.ok) {
            console.error("Failed to fetch merch items:", response.statusText);
            return [];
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

