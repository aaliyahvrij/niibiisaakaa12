import { Request, Response } from "express";
import { getConnection, queryDatabase } from "../services/databaseService";

export class OrderItemController {
     /**
     * Update the quantity of an item in the shopping cart (PUT request)
     * 
     * @param req - Request object, includes userId in params and itemId, quantity in body
     * @param res - Response object, used to send a response back to the client
     */
     public async updateShoppingCart(req: Request, res: Response): Promise<void> {
        const userId = req.params.userId;  // Extract userId from the URL parameters
        const { itemId, quantity } = req.body;  // Extract itemId and quantity from the request body

        try {
            // Fetch the user's shopping cart from the database
            const userCart = await queryDatabase("SELECT * FROM carts WHERE userId = ?", [userId]);

            // If no cart found for the user, send a 404 error
            if (!userCart) {
                res.status(404).json({ message: "Shopping cart not found" });
                return;
            }

            // Find the item in the user's cart by itemId
            const itemIndex = userCart.items.findIndex((item: any) => item.id === itemId);

            // If the item is not found, send a 404 error
            if (itemIndex === -1) {
                res.status(404).json({ message: "Item not found in cart" });
                return;
            }

            // Update the quantity of the item in the cart
            userCart.items[itemIndex].quantity = quantity;

            // Save the updated cart to the database
            await queryDatabase("UPDATE carts SET items = ? WHERE userId = ?", [userCart.items, userId]);

            // Send success response to the client
            res.status(200).json({ message: "Item quantity successfully updated" });
        } catch (error) {
            // If something goes wrong, send a 500 error
            res.status(500).json({ message: "An error occurred" });
        }
    }
}