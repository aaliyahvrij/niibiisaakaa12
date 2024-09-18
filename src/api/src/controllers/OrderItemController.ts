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
    /**
     * Adds an order item to the shopping cart for a user.
     * 
     * @param req {Request} - The request object containing the order item ID and quantity in the body.
     * @param res {Response} - The response object to send feedback to the client.
     * @returns {Promise<void>}
     */
    public async addOrderItemToCart(req: Request, res: Response): Promise<void> {
        const { orderItemId, amount } = req.body; // Destructures the request body to get 'orderItemId' and 'amount'. 'amount' is how much product is added in the cart.
        const userId = req.user!.id; // Assumes JWT middleware is used to authenticate and retrieve 'userId' from the token.

        try {
            const connection = await getConnection(); // Gets a connection to the database.

            // Executes an SQL query to insert the new order item into the 'shopping_cart' table.
            // It links the order item with the user, using 'userId', 'orderItemId', and the 'amount' to insert.
            await queryDatabase(
                connection,
                'INSERT INTO shopping_cart (user_id, orderItem_id, amount) VALUES (?, ?, ?)',
                [userId, orderItemId, amount] // Uses parameterized query to avoid SQL injection.
            );

            connection.release(); // Releases the database connection after the query has been executed.
            res.status(200).json({ message: 'Item successfully added to cart' }); // Sends a success message back to the client.
        } catch (error) {
            // If an error occurs during the process, it catches the error, logs it to the console,
            // and sends a 500 HTTP response indicating that adding the item to the cart failed.
            console.error('Error adding item to cart:', error);
            res.status(500).json({ message: 'Failed to add item to cart' });
        }
    }
}
        
        
   