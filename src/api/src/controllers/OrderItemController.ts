import { Request, Response, NextFunction } from "express";
import { orderItems } from "../fakeDatabase";
import { CartItem, OrderItem } from "@shared/types";
import { getConnection, queryDatabase } from "../services/databaseService";
import { ResultSetHeader } from "mysql2";
import { Connection } from "mysql2/promise";
import { Cart } from "@shared/types/Cart";
import { MerchItem } from "@shared/types/MerchItem";
import { Address } from "@shared/types";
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

    public async getMerchItems(req: Request, res: Response): Promise<void> {
        let connection: any = null;

        // Get the genre from the query; if none, use "all" as default
        const categoryFilter: string = (req.query.category as string) || "all";
        const priceValue: number = parseInt(req.query.priceValue as string, 10) || 100;

        if (!priceValue) {
            res.status(400).json({ message: "Missing parameters" });
            return;
        }

        try {
            connection = await getConnection();

            // SQL query to fetch game items
            let query: string = `
                SELECT i.item_id, i.name, i.thumbnail_url, i.description, i.price, GROUP_CONCAT(mc.category_name) AS categories
                FROM item i
                LEFT JOIN item_has_merch_category ihmc ON i.item_id = ihmc.item_item_id
                LEFT JOIN merch_category mc ON ihmc.merch_category_category_id = mc.category_id
                WHERE i.type = 'merch' AND i.price <= ?
            `;

            // If a specific genre is selected, add it to the query
            if (categoryFilter !== "all") {
                query += ` AND mc.category_name = ${connection.escape(categoryFilter)}`; // Use the selected genre
            }

            // Group the results by item ID
            query += " GROUP BY i.item_id";

            const merchItems: MerchItem = await queryDatabase(connection, query, priceValue);

            res.status(200).json(merchItems);
        } catch (error) {
            console.error("Error fetching merch items:", error);
            res.status(500).json({ message: "An error occurred while fetching merch items" }); // "internal server error" status code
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
            next(error); // Gebruik next om fouten door te geven aan Express' error-handler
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
                query += ` AND gg.genre_name = ${connection.escape(genreFilter)}`; // Use the selected genre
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
     * Fetches the cart items for a user based on their user ID.
     *
     * @param req {Request} - The request object containing user details (extracted from the token).
     * @param res {Response} - The response object used to send the cart data back to the client.
     * @returns {Promise<void>}
     */
    public async getCartItem(req: Request, res: Response): Promise<void> {
        // Retrieve the user ID from the request's user object.
        // The '?' safely checks if 'user' exists before accessing 'user_id', making the type 'number | undefined'.
        const userId: number | undefined = req.user?.user_id;
        console.log(userId); // Output the user ID to the console for debugging purposes.

        // If the user ID is not present, respond with a 400 (Bad Request) and an error message.
        if (!userId) {
            res.status(400).json({ message: "User ID is missing in the token" });
            return; // Exit the function early if the user ID is missing.
        }

        try {
            // Establish a connection to the database.
            // The 'any' type is used here because the connection's type is not strictly defined.
            const connection: any = await getConnection();

            // Execute a SQL query to fetch the order items for the specified user.
            // The result is cast as a 'string' since we expect a JSON string of cart items.
            const cartItems: CartItem [] = await queryDatabase(
                connection,
                `
    SELECT oi.order_item_id, oi.cart_id, oi.item_id, oi.quantity,
           i.name, i.thumbnail_url, i.price
    FROM order_item oi
    JOIN item i ON oi.item_id = i.item_id
    JOIN cart c ON oi.cart_id = c.cart_id
    WHERE c.user_id = ?`,
                [userId] // The user ID is passed as a parameter to avoid SQL injection.
            );

            connection.release(); // Release the database connection after the query execution.

            // If no items are returned, send a 200 status with a message indicating the cart is empty.
            if (cartItems.length === 0) {
                res.status(200).json({ message: "Cart is empty" });
                return; // End function execution if there are no items in the cart.
            }

            // Send the fetched cart items as a JSON response.
            res.status(200).json(cartItems);
        } catch (error) {
            // Log the error details for debugging.
            console.error("Error fetching cart:", error);
            // Respond with a 500 (Internal Server Error) if any exception occurs.
            res.status(500).json({ message: "Error fetching cart." });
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
        // Log de hele request body
        console.log("Received request body:", req.body);

        const { orderItemId } = req.body; // Destructureer orderItemId van request body
        console.log("Order item ID:", orderItemId);

        if (!orderItemId) {
            res.status(400).json({ message: "Order item ID is required." });
            return;
        }

        try {
            const connection: any = await getConnection();

            // Verwijder het order item zonder userId
            const deleteResult: any = await queryDatabase(
                connection,
                "DELETE FROM order_item WHERE order_item_id = ?",
                [orderItemId]
            );

            // Controleer of de verwijdering succesvol was
            if (deleteResult.affectedRows === 0) {
                res.status(404).json({ message: "Order item not found." });
                return;
            }

            res.status(200).json({ message: "Item successfully removed from cart." });
        } catch (error) {
            console.error("Error failed to delete item from cart:", error);
            res.status(500).json({ message: "Failed to delete item from cart." });
        }
    }/**
 * Fetches the shipping address for a user based on their user ID.
 *
 * @param req {Request} - The request object containing user details (extracted from the token).
 * @param res {Response} - The response object used to send the shipping address back to the client.
 * @returns {Promise<void>}
 */
public async getShippingAddress(req: Request, res: Response): Promise<void> {
    const userId: number | undefined = req.user?.user_id;
    
    if (!userId) {
        res.status(400).json({ message: "User ID is missing in the token" });
        return;
    }

    try {
        const connection: any = await getConnection();
        const address: Address[] = await queryDatabase(
            connection,
            "SELECT Street AS street, HouseNumber AS house_number, Country AS country FROM user WHERE user_id = ?",
            [userId]
        );

        connection.release();

        if (!address.length) {
            res.status(200).json({ message: "Shipping address not found" });
            return;
        }

        res.status(200).json(address[0]);
    } catch (error) {
        console.error("Error fetching shipping address:", error);
        res.status(500).json({ message: "Error fetching shipping address." });
    }
}
    /**
 * Update the quantity of an item in the shopping cart (PUT request).
 *
 * @param req - The request object, which includes the user ID in the parameters and item ID and quantity in the body.
 * @param res - The response object, used to send a response back to the client.
 */public async updateCartItemQuantity(req: Request, res: Response): Promise<void> {
    const userId: number | undefined = req.user?.user_id;
    const { itemId, quantity } = req.body;

    if (!userId) {
        res.status(400).json({ message: "User ID is missing in the token" });
        return;
    }

    if (!itemId || typeof quantity !== "number") {
        res.status(400).json({ message: "Invalid item ID or quantity" });
        return;
    }

    try {
        const connection: any = await getConnection();

        // Stap 1: Haal het item_id op uit de order_item tabel
        const selectItemQuery: string = `
            SELECT item_id 
            FROM order_item
            WHERE item_id = ?
            AND cart_id = (SELECT cart_id FROM cart WHERE user_id = ?)
        `;

        const selectItemParams: any = [itemId, userId];

        console.log(`Executing query: ${selectItemQuery} with parameters: ${selectItemParams}`);

        const [rows]: any = await queryDatabase(connection, selectItemQuery, selectItemParams);

        if (rows.length === 0) {
            res.status(404).json({ message: "Item not found in the cart" });
            return;
        }

        // Stap 2: Update de hoeveelheid van het item in de database
        const updateItemQuery: string = `
            UPDATE order_item
            SET quantity = ?
            WHERE item_id = ?
            AND cart_id = (SELECT cart_id FROM cart WHERE user_id = ?)
        `;

        const updateItemParams: any = [quantity, itemId, userId];

        console.log(`Executing query: ${updateItemQuery} with parameters: ${updateItemParams}`);

        await queryDatabase(connection, updateItemQuery, updateItemParams);

        connection.release();
        res.status(200).json({ message: "Item quantity successfully updated" });
    } catch (error) {
        console.error("Error updating cart item quantity:", error);
        res.status(500).json({ message: "An error occurred while updating the cart item quantity" });
    }
}

    public async addItemToCart(req: Request, res: Response): Promise<void> {
        const userId: number = req.user!.user_id;
        const { itemId, amount } = req.body;

        if (!userId || !itemId || !amount) {
            res.status(400).json({ message: "Missing parameters" });
            return;
        }

        try {
            const connection: any = await getConnection();

            // 1. Check if an order already exists for this user
            const cartQuery: string = "SELECT * FROM `cart` WHERE user_id = ?";
            const cart: Cart = await queryDatabase(connection, cartQuery, userId);

            let cartId: number;

            if (!cart.cart_id) {
                // 2. If no order exists, create a new one
                const createCartQuery: string = "INSERT INTO `cart` (user_id) VALUES (?)";
                const result: ResultSetHeader = await queryDatabase(connection, createCartQuery, userId);

                cartId = result.insertId;
            } else {
                cartId = cart.cart_id;
                console.log(cartId);
            }

            // 3. Insert or update the order item
            const insertOrderItemQuery: string = `
            INSERT INTO order_item (cart_id, item_id, quantity)
            VALUES (?, ?, ?)`;
            await queryDatabase(connection, insertOrderItemQuery, cartId, itemId, amount);

            res.status(200).json({ message: "Item added to cart" });
        } catch (error) {
            console.error("Error adding item to cart:", error);
            res.status(500).json({ message: "Error adding item to cart" });
        }
    }

// Function to handle purchase and delete the old cart
public async handlePurchaseAndDeleteOldCart(req: Request, res: Response): Promise<void> {
    const userId: number | undefined = req.user?.user_id; // Extract user ID from the token

    if (!userId) {
        res.status(400).json({ message: "User ID is missing" });
        return;
    }

    try {
        const connection: any = await getConnection();


        // Step 2: Move existing order items to cart_has_order_item
        const moveOrderItemsQuery:any= `
            INSERT INTO cart_has_order_item (cart_id, order_item_order_item_id)
            SELECT ?, order_item_id 
            FROM order_item 
            WHERE cart_id = (SELECT cart_id FROM cart WHERE user_id = ? LIMIT 1)
        `;
        await queryDatabase(connection, moveOrderItemsQuery, [userId]);

        // Step 3: Delete the old cart and associated order items
        const deleteOldCartQuery:any= `
            DELETE FROM cart WHERE user_id = ? AND cart_id != ?
        `;
        await queryDatabase(connection, deleteOldCartQuery, [userId]);

        const deleteOldOrderItemsQuery: any = `
            DELETE FROM order_item WHERE cart_id = (SELECT cart_id FROM cart WHERE user_id = ?)
        `;
        await queryDatabase(connection, deleteOldOrderItemsQuery, [userId]);

        // Release the connection
        connection.release();

        // Send a success response
        res.status(200).json({ message: "Purchase successful, old cart removed" });
    } catch (error) {
        console.error("Error during purchase:", error);
        res.status(500).json({ message: "An error occurred while processing the purchase" });
    }
}
}

