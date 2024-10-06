import { Request, Response } from "express";
import { getConnection, queryDatabase } from "../services/databaseService";


export class OrderItemController {
    


    /**
     * Fetches all game items from the database.
     *
     * @param _req {Request} - The request object (not used here).
     * @param res {Response} - The response object used to send data back.
     * @returns {Promise<void>}
     */
    public async getAllGameItems(req: Request, res: Response): Promise<void> {
        let connection: any = null;
    
          // Get the genre from the query; if none, use "all" as default
        const genreFilter: string = (req.query.genre as string) || "all"; 
    
        try {
            connection = await getConnection();

            // SQL query to fetch game items
            let query: string = `
                SELECT i.item_id, i.name, i.thumbnail_url, i.description, i.price, GROUP_CONCAT(gg.genre_name) AS genres
                FROM item i
                LEFT JOIN item_has_game_genre ihgg ON i.item_id = ihgg.item_item_id
                LEFT JOIN game_genre gg ON ihgg.game_genre_genre_id = gg.genre_id
                WHERE i.type = 'game'
            `;

            // If a specific genre is selected, add it to the query
            if (genreFilter !== "all") {
                query += ` AND gg.genre_name = ${connection.escape(genreFilter)}`;  // Use the selected genre
            }
    
            // Group the results by item ID
            query += " GROUP BY i.item_id";
    
          
            const gameItems: any = await queryDatabase(connection, query); 

            res.status(200).json(gameItems); 
        } catch (error) {
            console.error("Error fetching game items:", error);
            res.status(500).json({ message: "An error occurred while fetching game items" }); // "internal server error" status code
        } finally {
            if (connection) {
                await connection.release();
            }
        }
    }
    





    /**
     * Update the quantity of an item in the shopping cart (PUT request)
     *
     * @param req - Request object, includes userId in params and itemId, quantity in body
     * @param res - Response object, used to send a response back to the client
     */
    public async updateShoppingCart(req: Request, res: Response): Promise<void> {
        const userId: string = req.params.userId; // Extract userId from the URL parameters
        const { itemId, quantity } = req.body; // Extract itemId and quantity from the request body

        try {
            const connection: any = await getConnection();

            // Fetch the user's shopping cart from the database
            const userCart: any = await queryDatabase(connection, "SELECT * FROM cart WHERE user_id = ?", [
                userId,
            ]);

            // If no cart found for the user, send a 404 error
            if (userCart.length === 0) {
                res.status(404).json({ message: "Shopping cart not found" });
                return;
            }

            const cartId: any = userCart[0].cart_id; // Get the cart ID

            // Check if the item is in the cart
            const cartItem: any = await queryDatabase(
                connection,
                "SELECT * FROM cart_has_order_item WHERE cart_id = ? AND order_item_item_id = ?",
                [cartId, itemId]
            );

            // If item not found, send a 404 error
            if (cartItem.length === 0) {
                res.status(404).json({ message: "Item not found in cart" });
                return;
            }

            // Save the updated cart to the database
            await queryDatabase(
            connection,
            "UPDATE cart_has_order_item SET quantity = ? WHERE cart_id = ? AND order_item_item_id = ?",
            [quantity, cartId, itemId]
        );

            // Send success response to the client
            res.status(200).json({ message: "Item quantity successfully updated" });
        } catch (error) {
            // If something goes wrong, send a 500 error
            res.status(500).json({ message: "An error occurred" });
        }
    }
}
