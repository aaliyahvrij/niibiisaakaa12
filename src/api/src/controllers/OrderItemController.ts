import { Request, Response } from "express";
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
}
