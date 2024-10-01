import { Request, Response } from "express";
import { orderItems } from "../fakeDatabase";
import { OrderItem } from "@shared/types";
import { getConnection, queryDatabase } from "../services/databaseService"; 

/**
 * Handles all endpoints related to the Order Item resource
 */
export class OrderItemController {
    /**
     * Get all order items
     * 
     * @param _ Request object (unused)
     * @param res Response object
     */
    public getAll(_: Request, res: Response): void {
        res.json(orderItems);
    }

    /**
     * Get product information by id
     * 
     * @param _ Request object (unused)
     * @param res Response object
     */
    public async getProductById(req: Request, res: Response): Promise<void> {
        let connection: any = null;
        const id: string = req.params.id; // Switch with logic to get id
        // const id: number = 1;
        try {
            connection = await getConnection();
    
            const productData: OrderItem[] = await queryDatabase<OrderItem[]>(
                connection,
                "SELECT * FROM item WHERE item_id = ?",
                id
            );

            res.status(200).json(productData);
        } catch (error) {
            console.error("Error retrieving item data:", error);
            res.status(500).json({ message: "Server error retrieving data." });
        }
    }
}
