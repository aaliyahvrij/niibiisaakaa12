import { Item, OrderItem } from "@shared/types";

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

        return (await response.json()) as Item[];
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