import { Request, Response } from "express";
import { orderItems } from "../fakeDatabase";
import { OrderItem } from "@shared/types";
import { getConnection, queryDatabase } from "../services/databaseService"; 
import { ResultSetHeader } from "mysql2";

export class OrderItemController {
    /**
     * Fetches all products from the database to display both the game and merch page.
     * @param _req {Request} - The request object.
     * @param res {Response} - The response object.
     * @returns {Promise<void>}
     */

    public async getAllOrderItems(_: Request, res: Response): Promise<void> {
        let connection: any = null;

        try {
            connection = await getConnection();

            const query: string = "SELECT * FROM orderItems"; // Here I will put the actual query when i know the database structure.

            const orderItems: ResultSetHeader = await queryDatabase(connection, query);

            res.status(200).json(orderItems); // "ok" status
        } catch (error) {
            console.error("Error fetching order items:", error);
            res.status(500).json({ message: "An error occurred while fetching orderItems" }); // "internal server error" status code
        } finally {
            if (connection) {
                await connection.release();
            }
        }
    }
    /**
     * Adds an order item to the shopping cart for a user.
     * 
     * @param req {Request} - The request object containing the order item ID and quantity in the body.
     * @param res {Response} - The response object to send feedback to the client.
     * @returns {Promise<void>}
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
        const id: string = req.params.id;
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
