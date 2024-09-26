import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getConnection, queryDatabase } from "../services/databaseService"; 
import { UserData } from "@shared/types";
import { UserLoginFormModel, UserRegisterFormModel } from "@shared/formModels";
import { CustomJwtPayload } from "../types/jwt";
import { UserHelloResponse } from "@shared/responses/UserHelloResponse";
import { orderItems } from "../fakeDatabase";

export class UserController {
    /**
     * Register a user using {@link UserRegisterFormModel}
     * Returns a 200 with a message when successful.
     * Returns a 400 with a message detailing the reason otherwise.
     *
     * @param req Request object
     * @param res Response object
     */
    public async register(req: Request, res: Response): Promise<void> {
        const formModel: UserRegisterFormModel = req.body as UserRegisterFormModel;
        console.log('Received req.headers:', req.headers);
        console.log('Received req.body:', req.body);

        const missingFields: string[] = [];
    
        if (!formModel.email) {
            missingFields.push("email");
        }
        if (!formModel.password) {
            missingFields.push("password");
        }
        if (!formModel.username) {
            missingFields.push("username");
        }
        if (!formModel.birthday) {
            missingFields.push("birthday");
        }
        if (!formModel.gender) {
            missingFields.push("gender");
        }
        if (!formModel.street) {
            missingFields.push("street");
        }
        if (!formModel.housenumber) {
            missingFields.push("housenumber");
        }
        if (!formModel.country) {
            missingFields.push("country");
        }
    

        if (missingFields.length > 0) {
            res.status(400).json({ 
                message: "The following fields are missing or empty: " + missingFields.join(", ")
            });
            return;
        }
   
        try {
            const connection = await getConnection();
    
            const existingUser = await queryDatabase<UserData[]>(
                connection,
                "SELECT * FROM user WHERE email = ?",
                formModel.email
            );
    
            if (existingUser.length > 0) {
                res.status(400).json({ message: "This email address is already used." });
                return;
            }
    
            const hashedPassword = bcrypt.hashSync(formModel.password, 10);
    
            await queryDatabase(
                connection,
                "INSERT INTO users (email, password, username, street, house_number, country, birthday, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                formModel.email,
                hashedPassword,
                formModel.username,
                formModel.street || '',
                formModel.housenumber || '',
                formModel.country || '',
                formModel.birthday,
                formModel.gender || ''
            );
    
            res.status(200).json({ message: "Successfully registered user." });
        } catch (error) {
            console.error("Error during registration:", error);
            res.status(500).json({ message: "Server error during registration." });
        }
    }
    

    /**
     * Login a user using a {@link UserLoginFormModel}
     * Returns a 200 with a message when successful.
     * Returns a 400 with a message detailing the reason otherwise.
     *
     * @param req Request object
     * @param res Response object
     */
    public async login(req: Request, res: Response): Promise<void> {
        const formModel: UserLoginFormModel = req.body as UserLoginFormModel;

        if (!formModel.email || !formModel.password) {
            res.status(400).json({ message: "Both email and password are required." });
            return;
        }

        try {
            const connection = await getConnection();

            // Retrieve user from the database
            const users = await queryDatabase<UserData[]>(
                connection,
                "SELECT * FROM user WHERE email = ?",
                formModel.email
            );

            const user = users[0];

            if (!user) {
                res.status(400).json({ message: "User not found" });
                return;
            }

            const passwordMatch = bcrypt.compareSync(formModel.password, user.password);

            if (!passwordMatch) {
                res.status(400).json({ message: "Incorrect password" });
                return;
            }

            const payload: CustomJwtPayload = { userId: user.id };

            const token = jwt.sign(payload, process.env.JWT_SECRET_KEY as string, { expiresIn: "1h" });

            res.json({ token });
        } catch (error) {
            console.error("Error during login:", error);
            res.status(500).json({ message: "Server error during login." });
        }
    }

    /**
     * Logout a user using a valid JWT token
     * Always returns a 200 signaling success
     *
     * @param _ Request object (unused)
     * @param res Response object
     */
    public logout(_: Request, res: Response): void {
        // TODO: Optional: Revoke the JWT token.

        res.json({
            message: "You are logged out.",
        });
    }

    /**
     * Temporary method to return some data about a user with a valid JWT token
     * Always returns a 200 with {@link UserHelloResponse} as the body.
     *
     * @param req Request object
     * @param res Response object
     */
    public async hello(req: Request, res: Response): Promise<void> {
        try {
            const userData: UserData = req.user!;

            const cartItemNames: string[] | undefined = userData.cart?.map(
                (e) => orderItems.find((f) => f.id === e.id)!.name
            );

            const response: UserHelloResponse = {
                email: userData.email,
                cartItems: cartItemNames,
            };

            res.json(response);
        } catch (error) {
            console.error("Error in hello method:", error);
            res.status(500).json({ message: "Server error in hello method." });
        }
    }

    /**
     * Add an order item to the cart of the user
     * Always returns a 200 with the total number of order items in the cart as the body.
     *
     * @param req Request object
     * @param res Response object
     */
    public async addOrderItemToCart(req: Request, res: Response): Promise<void> {
        try {
            const userData: UserData = req.user!;
            const id: number = parseInt(req.params.id);

            // TODO: Validate item ID and check if it exists in the database

            userData.cart ??= [];
            userData.cart.push({
                id: id,
                amount: 1,
            });

            res.json(userData.cart?.length || 0);
        } catch (error) {
            console.error("Error adding item to cart:", error);
            res.status(500).json({ message: "Server error adding item to cart." });
        }
    }

}
