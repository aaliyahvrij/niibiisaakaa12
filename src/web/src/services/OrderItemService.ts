import { OrderItem } from "@shared/types";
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
