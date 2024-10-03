import { Item, CartItem, OrderItem } from "@shared/types";
import { MerchItem } from "@shared/types/MerchItem";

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
    public async getProductById(productId: string): Promise<Item[] | undefined> {
        const response: Response = await fetch(`${viteConfiguration.API_URL}orderItemById/${productId}`, {
            method: "get",
        });

        if (!response.ok) {
            console.error(response);

            return undefined;
        }

        return (await response.json()) as Item[];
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
