import { Request, Response, NextFunction } from "express";
import { orderItems } from "../fakeDatabase";
import { OrderItem } from "@shared/types";
import { getConnection, queryDatabase } from "../services/databaseService";
import { ResultSetHeader } from "mysql2";
import { Connection } from "mysql2/promise";

export class OrderItemController {
    /**
     * Fetches all products from the database to display both the game and merch page.
     * @param _req {Request} - The request object.
     * @param res {Response} - The response object.
     * @returns {Promise<void>}

     */

    public async getAllItems(_: Request, res: Response): Promise<void> {
        let connection: any = null;
    
        try {
            connection = await getConnection();
            const query: string = "SELECT item_id, name, thumbnail_url, description, price, type FROM item";
            const orderItems: OrderItem[] = await queryDatabase<OrderItem[]>(connection, query);
            
            console.log("Fetched order items:", orderItems); // Controleer de URLs hier
            res.status(200).json(orderItems);
        } catch (error) {
            console.error("Error fetching order items:", error);
            res.status(500).json({ message: "An error occurred while fetching orderItems" });
        } finally {
            if (connection) {
                await connection.release();
            }
        }
    }
    
    

    /**
     * Fetches all products from the database to display on the merch page.
     * @param _req {Request} - The request object.
     * @param res {Response} - The response object.
     * @returns {Promise<void>}

     */

    public async getMerchItems(_: Request, res: Response): Promise<void> {
        let connection: any = null;

        try {
            connection = await getConnection();

            const query: string = "SELECT * FROM item WHERE type = 'merch' ";

            const merchItems: ResultSetHeader = await queryDatabase(connection, query);

            res.status(200).json(merchItems); // "ok" status
        } catch (error) {
            console.error("Error fetching merch items:", error);
            res.status(500).json({ message: "An error occurred while fetching merchItems" }); // "internal server error" status code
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

public async getProductById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const id: string = req.params.id;
        const connection: Connection = await getConnection(); // Voeg type-annotatie toe voor connection
        const productData: OrderItem[] = await queryDatabase<OrderItem[]>(
            connection,
            "SELECT * FROM item WHERE item_id = ?",
            id
        );

        if (!productData || productData.length === 0) {
            res.status(404).json({ message: "Product not found" });
            return;
        }

        res.status(200).json(productData);
    } catch (error) {
        console.error("Error retrieving item data:", error);
        next(error);  // Gebruik next om fouten door te geven aan Express' error-handler
    }
}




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

    public async addOrderItemToCart(req: Request, res: Response): Promise<void> {
        const { itemId, amount } = req.body; // Destructures the request body to get 'orderItemId' and 'amount'. 'amount' is how much product is added in the cart.
        const userId: number = req.user!.id; // Assumes JWT middleware is used to authenticate and retrieve 'userId' from the token.

        try {
            const connection: any = await getConnection(); // Gets a connection to the database.

            // Executes an SQL query to insert the new order item into the 'shopping_cart' table.
            // It links the order item with the user, using 'userId', 'orderItemId', and the 'amount' to insert.
            await queryDatabase(
                connection,
                "INSERT INTO shopping_cart (user_id, item_id, amount) VALUES (?, ?, ?)",
                [userId, itemId, amount] // Uses parameterized query to avoid SQL injection.
            );

            connection.release(); // Releases the database connection after the query has been executed.
            res.status(200).json({ message: "Item successfully added to cart" }); // Sends a success message back to the client.
        } catch (error) {
            // If an error occurs during the process, it catches the error, logs it to the console,
            // and sends a 500 HTTP response indicating that adding the item to the cart failed.
            console.error("Error adding item to cart:", error);
            res.status(500).json({ message: "Failed to add item to cart" });
        }
    }
        public async addOrderItemToCart(req: Request, res: Response): Promise<void> {
            const { orderItemId, amount } = req.body; // Destructures the request body to get 'orderItemId' and 'amount'. 'amount' is how much product is added in the cart.
            const userId: number = req.user!.id; // Assumes JWT middleware is used to authenticate and retrieve 'userId' from the token.
    
            try {
                const connection: any = await getConnection(); // Gets a connection to the database.
    
                // Executes an SQL query to insert the new order item into the 'order_item' table.
                // It links the order item with the orderitemid, using 'itemid' and the 'quantity' to insert.
                await queryDatabase(
                    connection,
                    "INSERT INTO order_item (order_item_id, item_id, quantity) VALUES (?, ?, ?)",
                    [userId, orderItemId, amount] // Uses parameterized query to avoid SQL injection.
                );
    
                connection.release(); // Releases the database connection after the query has been executed.
                res.status(200).json({ message: "Item successfully added to cart" }); // Sends a success message back to the client.
            } catch (error) {
                // If an error occurs during the process, it catches the error, logs it to the console,
                // and sends a 500 HTTP response indicating that adding the item to the cart failed.
                console.error("Error adding item to cart:", error);
                res.status(500).json({ message: "Failed to add item to cart" });
            }
        }

    /**
     * removes an order item to the shopping cart for a user.
     *
     * @param req {Request} - The request object containing the order item ID and quantity in the body.
     * @param res {Response} - The response object to send feedback to the client.
     * @returns {Promise<void>}
     */
    public async removeOrderItemToCart(req: Request, res: Response): Promise<void> {
        const { orderItemId } = req.body;
    
        try {
            const connection: any = await getConnection(); // Gets a connection to the database.
    
            // Executes a correct SQL query to delete an order item from the 'order_item' table.
            // The WHERE clause ensures only the correct row is deleted.
            await queryDatabase(
                connection,
                "DELETE FROM order_item WHERE order_item_id = ?",
                [orderItemId] // Uses parameterized query to avoid SQL injection.
            );
    
            connection.release(); // Releases the database connection after the query has been executed.
            res.status(200).json({ message: "Item successfully removed from cart" }); // Sends a success message back to the client.
        } catch (error) {
            // If an error occurs during the process, it catches the error, logs it to the console,
            // and sends a 500 HTTP response indicating that removing the item from the cart failed.
            console.error("Error failed to delete item from cart:", error);
            res.status(500).json({ message: "Failed to delete item from cart" });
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
            const userCart: any = await queryDatabase(
                connection,
                "SELECT * FROM carts WHERE userId = ?",
                userId
            );

            // If no cart found for the user, send a 404 error
            if (!userCart) {
                res.status(404).json({ message: "Shopping cart not found" });
                return;
            }

            // Find the item in the user's cart by itemId
            const itemIndex: any = userCart.items.findIndex((item: any) => item.id === itemId);

            // If the item is not found, send a 404 error
            if (itemIndex === -1) {
                res.status(404).json({ message: "Item not found in cart" });
                return;
            }

            // Update the quantity of the item in the cart
            userCart.items[itemIndex].quantity = quantity;

            // Save the updated cart to the database
            await queryDatabase(
                connection,
                "UPDATE carts SET items = ? WHERE userId = ?",
                userCart.items,
                userId
            );

            // Send success response to the client
            res.status(200).json({ message: "Item quantity successfully updated" });
        } catch (error) {
            console.error("Error retrieving item data:", error);
            res.status(500).json({ message: "Server error retrieving data." });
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
            const userId: number = req.user!.id; // Assumes JWT middleware is used to authenticate and retrieve 'userId' from the token.
    
            try {
                const connection: any = await getConnection(); // Gets a connection to the database.
    
                // Executes an SQL query to insert the new order item into the 'order_item' table.
                // It links the order item with the orderitemid, using 'itemid' and the 'quantity' to insert.
                await queryDatabase(
                    connection,
                    "INSERT INTO order_item (order_item_id, item_id, quantity) VALUES (?, ?, ?)",
                    [userId, orderItemId, amount] // Uses parameterized query to avoid SQL injection.
                );
    
                connection.release(); // Releases the database connection after the query has been executed.
                res.status(200).json({ message: "Item successfully added to cart" }); // Sends a success message back to the client.
            } catch (error) {
                // If an error occurs during the process, it catches the error, logs it to the console,
                // and sends a 500 HTTP response indicating that adding the item to the cart failed.
                console.error("Error adding item to cart:", error);
                res.status(500).json({ message: "Failed to add item to cart" });
            }
        }
    

    /**
     * removes an order item to the shopping cart for a user.
     *
     * @param req {Request} - The request object containing the order item ID and quantity in the body.
     * @param res {Response} - The response object to send feedback to the client.
     * @returns {Promise<void>}
     */
    public async removeOrderItemToCart(req: Request, res: Response): Promise<void> {
        const { orderItemId } = req.body;
    
        try {
            const connection: any = await getConnection(); // Gets a connection to the database.
    
            // Executes a correct SQL query to delete an order item from the 'order_item' table.
            // The WHERE clause ensures only the correct row is deleted.
            await queryDatabase(
                connection,
                "DELETE FROM order_item WHERE order_item_id = ?",
                [orderItemId] // Uses parameterized query to avoid SQL injection.
            );
    
            connection.release(); // Releases the database connection after the query has been executed.
            res.status(200).json({ message: "Item successfully removed from cart" }); // Sends a success message back to the client.
        } catch (error) {
            // If an error occurs during the process, it catches the error, logs it to the console,
            // and sends a 500 HTTP response indicating that removing the item from the cart failed.
            console.error("Error failed to delete item from cart:", error);
            res.status(500).json({ message: "Failed to delete item from cart" });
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
            const userCart: any = await queryDatabase(
                connection,
                "SELECT * FROM carts WHERE userId = ?",
                userId
            );
    
            // If no cart found for the user, send a 404 error
            if (!userCart) {
                res.status(404).json({ message: "Shopping cart not found" });
                return;
            }

            // Find the item in the user's cart by itemId
            const itemIndex: any = userCart.items.findIndex((item: any) => item.id === itemId);

            // If the item is not found, send a 404 error
            if (itemIndex === -1) {
                res.status(404).json({ message: "Item not found in cart" });
                return;
            }

            // Update the quantity of the item in the cart
            userCart.items[itemIndex].quantity = quantity;

            // Save the updated cart to the database
            await queryDatabase(
                connection,
                "UPDATE carts SET items = ? WHERE userId = ?",
                userCart.items,
                userId
            );
            // Send success response to the client
            res.status(200).json({ message: "Item quantity successfully updated" });
        } catch (error) {
            // If something goes wrong, send a 500 error
            res.status(500).json({ message: "An error occurred" });
        }
    }
}
