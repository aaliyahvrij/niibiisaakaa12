import { Request, Response, NextFunction } from "express";
import { orderItems } from "../fakeDatabase";
import { CartItem, OrderItem } from "@shared/types";
import { getConnection, queryDatabase } from "../services/databaseService";
import { ResultSetHeader } from "mysql2";
import { Connection } from "mysql2/promise";
import { Cart } from "@shared/types/Cart";
import { MerchItem } from "@shared/types/MerchItem";
import { Address } from "@shared/types";
import { GameItem } from "@shared/types/GameItem";
import { RatingResponse } from "@shared/types/Rating";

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
     */
    public async getProductById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id: string = req.params.id;
            const connection: Connection = await getConnection();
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
            next(error);
        }
    }

    public async getGameGenreById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id: string = req.params.id;
            const connection: Connection = await getConnection();
            const productData: string = await queryDatabase<string>(
                connection,
                "SELECT genre_name FROM game_genre JOIN item_has_game_genre ON item_has_game_genre.game_genre_genre_id = game_genre.genre_id WHERE item_item_id = ?",
                id
            ); 

            if (!productData || productData.length === 0) {
                res.status(404).json({ message: "Product not found" });
                return;
            }

            res.status(200).json(productData);
        } catch (error) {
            console.error("Error retrieving item data:", error);
            next(error);
        }
    }

    /**
     * Get rating by id
     */
    public async getRating(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id: string = req.params.id;
            const connection: Connection = await getConnection();
            const rating: RatingResponse = await queryDatabase<RatingResponse>(
                connection,
                "SELECT AVG(rating) AS average_rating FROM reviews WHERE item_id = ?",
                id
            );

            if (!rating) {
                res.status(404).json({ message: "Failed to retrieve rating" });
                return;
            }

            res.status(200).json(rating);
        } catch (error) {
            console.error("Error retrieving item data:", error);
            next(error);
        }
    }

    /**
     * Place rating
     */
    public async placeRating(req: Request, res: Response): Promise<void> {
        try {
            const { user_id, item_id, rating, review } = req.body;

            if (!user_id || !item_id || !rating || !review) {
                res.status(400).json({ message: "Missing required fields" });
                return;
            }

            const connection: Connection = await getConnection();

            console.log("Executing query with:", [user_id, item_id, rating, review]);

            await queryDatabase(
                connection,
                "INSERT INTO reviews (user_id, item_id, rating, review) VALUES (?) ON DUPLICATE KEY UPDATE rating = VALUES(rating), review = VALUES(review)",
                [user_id, item_id, rating, review]
            );
            res.status(200).json({ message: "Rating successfully placed or updated" });
        } catch (error) {
            console.error("Error retrieving item data:", error);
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

        // 'genreFilter' is a string that stores the genre. If no genre is provided in the query string, it defaults to "all".
        const genreFilter: string = (req.query.genre as string) || "all";
        const priceValue: number = parseInt(req.query.priceValue as string, 10) || 100;

        if (!priceValue) {
            res.status(400).json({ message: "Missing parameters" });
            return;
        }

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

            // If the user has specified a genre in the query string (i.e., genreFilter is not 'all'), we add a filter to the SQL query
            if (genreFilter !== "all") {
                // Escape the genre value to prevent SQL injection
                query += ` AND gg.genre_name = ${connection.escape(genreFilter)}`; // Use the selected genre
            }

            // Add the price filter to the query
            if (priceValue) {
                query += ` AND i.price <= ${connection.escape(priceValue)}`; // Filter by price
            }

            // We group the results by item_id to make sure items with multiple genres are grouped together.
            query += " GROUP BY i.item_id";

            // Run the query on the database.
            // 'gameItems' is expected to be an array or object that holds the fetched game items.
            const gameItems: GameItem = await queryDatabase(connection, query);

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
            const cartItems: CartItem[] = await queryDatabase(
                connection,
                `
               SELECT ci.cart_item_id, ci.cart_id, ci.item_id, ci.quantity,
                   i.name, i.thumbnail_url, i.price
            FROM cart_items ci
            JOIN item i ON ci.item_id = i.item_id
            JOIN cart c ON ci.cart_id = c.cart_id
            WHERE c.user_id = ?
            `,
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
        const { cartItemId } = req.body;

        console.log("cart item ID:", cartItemId);
        console.log("Received request body:", req.body);
        console.log("Full request:", req);

        if (!cartItemId) {
            res.status(400).json({ message: "Cart item ID is required." });
            return;
        }

        try {
            const connection: any = await getConnection();

            const deleteResult: any = await queryDatabase(
                connection,
                "DELETE FROM cart_items WHERE cart_item_id = ?",
                [cartItemId]
            );

            connection.release();

            if (deleteResult.affectedRows === 0) {
                res.status(404).json({ message: "No items found in the cart." });
                return;
            }

            res.status(200).json({ message: "All items successfully removed from the cart." });
        } catch (error) {
            console.error("Error removing items from cart:", error);
            res.status(500).json({ message: "Failed to delete items from cart." });
        }
    }
    /**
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
     * @param req - The request object, which includes the user ID in the parameters and cart item ID and quantity in the body.
     * @param res - The response object, used to send a response back to the client.
     */
    public async updateCartItemQuantity(req: Request, res: Response): Promise<void> {
        const { quantity } = req.body; // Get cart ID, item ID, and quantity from the request body

        // Validate cartId, itemId, and quantity
        if (!quantity) {
            res.status(400).json({ message: "Invalid cart ID, item ID, or quantity" });
            return;
        }

        // Debugging parameter types and values
        console.log(`Quantity: ${quantity}`);

        try {
            const connection: any = await getConnection();

            const updateItemQuery: string = `
              UPDATE cart_items
            SET quantity = ?
           
        `;

            const updateItemParams: any = [quantity]; // Ensure these are correct

            // Log the query and parameters
            console.log(
                `Executing query: ${updateItemQuery} with parameters: ${JSON.stringify(updateItemParams)}`
            );

            await queryDatabase(connection, updateItemQuery, updateItemParams); // Execute the query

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
            const cart: Cart[] = await this.selectCart(connection, userId);

            let cartId: number;

            if (cart.length === 0) {
                // 2. If no order exists, create a new one
                cartId = await this.createCart(connection, userId);
            } else {
                cartId = cart[0]?.cart_id;

                if (!cartId) {
                    throw new Error("Retrieved cart but cart_id is null");
                }
            }

            // 3. Insert or update the order item
            const insertCartItemQuery: string = `
            INSERT INTO cart_items (cart_id, item_id, quantity)
            VALUES (?, ?, ?)`;
            await queryDatabase(connection, insertCartItemQuery, cartId, itemId, amount);

            res.status(200).json({ message: "Item added to cart" });
        } catch (error) {
            console.error("Error adding item to cart:", error);
            res.status(500).json({ message: "Error adding item to cart" });
        }
    }

    private async selectCart(connection: any, userId: number): Promise<Cart[]> {
        const cartQuery: string = "SELECT * FROM `cart` WHERE user_id = ?";
        const cart: Cart[] = await queryDatabase(connection, cartQuery, userId);
        return cart;
    }

    private async createCart(connection: any, userId: number): Promise<number> {
        const createCartQuery: string = "INSERT INTO `cart` (user_id) VALUES (?)";
        const result: ResultSetHeader = await queryDatabase(connection, createCartQuery, userId);

        if (!result.insertId) {
            throw new Error("Cart creation failed");
        }

        const cartId: number = result.insertId;
        return cartId;
    }

    public async handlePurchase(req: Request, res: Response): Promise<void> {
        const userId: number | undefined = req.user?.user_id;

        if (!userId) {
            res.status(400).json({ message: "User ID is missing in the token" });
            return;
        }

        let connection: any; // Declare the connection variable here

        try {
            connection = await getConnection(); // Initialize the connection

            // Start a transaction
            await connection.query("START TRANSACTION");

            // Step 1: Insert a new order in the order table
            const [orderResult]: any = await connection.query(
                `
                INSERT INTO \`order\` (user_id)
                VALUES (?)
                `,
                [userId]
            );

            const orderId: any = orderResult.insertId; // Get the newly created order ID

            // Step 2: Insert items into the order_items table from the cart_items
            await connection.query(
                `
                INSERT INTO order_items (order_id, item_id, quantity)
                SELECT ?, ci.item_id, ci.quantity
                FROM cart_items ci
                JOIN cart c ON ci.cart_id = c.cart_id
                WHERE c.user_id = ?
                `,
                [orderId, userId]
            );

            // Step 3: Optionally, delete the cart items if the order was successful
            await connection.query(
                `
                DELETE ci
                FROM cart_items ci
                JOIN cart c ON ci.cart_id = c.cart_id
                WHERE c.user_id = ?
                `,
                [userId]
            );

            // Commit the transaction
            await connection.query("COMMIT");
            connection.release();

            res.status(200).json({ message: "Purchase completed successfully" });
        } catch (error) {
            // If there was an error, rollback the transaction
            if (connection) {
                await connection.query("ROLLBACK");
                connection.release();
            }

            console.error("Error during purchase:", error);
            res.status(500).json({ message: "Error during purchase." });
        }
    }
}
