/* eslint-disable @typescript-eslint/require-await */
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getConnection, queryDatabase } from "../services/databaseService";
import { UserData } from "@shared/types";
import { UserLoginFormModel, UserRegisterFormModel } from "@shared/formModels";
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

        // Bepaal de vereiste velden voor het formulier
        const requiredFields: { [key: string]: string } = {
            email: formModel.email,
            password: formModel.password,
            username: formModel.username,
            birthday: formModel.birthday,
            gender: formModel.gender,
            street: formModel.street,
            housenumber: formModel.housenumber,
            country: formModel.country,
        };

        // Controleer de ontbrekende velden
        const missingFields: string[] = Object.keys(requiredFields).filter((field) => {
            return !requiredFields[field]; // Controleert of een veld leeg of undefined is
        });

        // Als er ontbrekende velden zijn, retourneer een foutmelding
        if (missingFields.length > 0) {
            res.status(400).json({
                message: "The following fields are missing or empty: " + missingFields.join(", "),
            });
            return;
        }

        try {
            const connection: any = await getConnection();

            // Controleer of de gebruiker al bestaat
            const existingUser: UserData[] = await queryDatabase<UserData[]>(
                connection,
                "SELECT * FROM user WHERE email = ?",
                formModel.email
            );

            if (existingUser.length > 0) {
                res.status(400).json({ message: "This email address is already used." });
                return;
            }

            // Gebruiker toevoegen aan de database zonder hashing
            await queryDatabase(
                connection,
                "INSERT INTO user (email, password, username, street, houseNumber, country, dateofBirth, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                formModel.email,
                formModel.password, // Geen hashing, gewoon opslaan
                formModel.username,
                formModel.street || "",
                formModel.housenumber || "",
                formModel.country || "",
                formModel.birthday,
                formModel.gender || ""
            );

            // Geef een succesvolle registratieboodschap terug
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

        const connection: any = await getConnection();
        const users: UserData[] = await queryDatabase<UserData[]>(
            connection,
            "SELECT * FROM user WHERE email = ?",
            formModel.email
        );

        const user: UserData = users[0];

        if (!user) {
            res.status(400).json({ message: "Incorrect password or email" });
            res.status(400).json({ message: "Incorrect password or email" });
            return;
        }

        // Voeg het user_id toe aan de payload van het JWT-token
        // eslint-disable-next-line @typescript-eslint/typedef
        const payload = { user_id: user.user_id }; // Let op: 'user_id' moet overeenkomen met je databasekolom

        const token: string = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: "1h" });

        res.json({ token });
    }
    
    
    

    /**
     * Logout a user using a valid JWT token
     * Always returns a 200 signaling success
     * Always returns a 200 signaling success
     *
     * @param _ Request object (unused)
     * @param res Response object
     */
    public logout(_: Request, res: Response): void {
        // TODO: Optional: Revoke the JWT token.
        // TODO: Optional: Revoke the JWT token.

        res.json({
            message: "You are logged out.",
        });
    }

    /**
     * Temporary method to return some data about a user with a valid JWT token
     * Always returns a 200 with {@link UserHelloResponse} as the body.
     * Always returns a 200 with {@link UserHelloResponse} as the body.
     *
     * @param req Request object
     * @param res Response object
     */
    // eslint-disable-next-line @typescript-eslint/require-await
    public async hello(req: Request, res: Response): Promise<void> {
        try {
            const userData: UserData = req.user!;

            // Controleer of cart bestaat, anders initialiseer het met een lege array
            if (!userData.cart) {
                userData.cart = [];
            }

            const cartItemNames: string[] = userData.cart.map(
                (e) => orderItems.find((f) => f.id === String(e.id))?.name || "Unknown item"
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
    /**
     * Haal de informatie van de ingelogde gebruiker op
     *
     * @param req Request object
     * @param res Response object
     */
    public async getUserInfo(req: Request, res: Response): Promise<void> {
        try {
            // Verkrijg de gebruiker ID uit het request (wordt toegevoegd door de authenticatiemiddleware)
            const userId: number = req.user!.user_id; // req.user moet al zijn ingesteld door de middleware

            // Maak verbinding met de database
            const connection: any = await getConnection();

            // Voer een query uit om de gebruikersinformatie op te halen
            const users: UserData[] = await queryDatabase<UserData[]>(
                connection,
                "SELECT user_id, email, username, street, houseNumber, country, dateofBirth, gender FROM user WHERE user_id = ?",
                userId
            );

            // Controleer of de gebruiker is gevonden
            // eslint-disable-next-line @typescript-eslint/typedef
            const user = users[0];
            if (!user) {
                res.status(404).json({ message: "User not found" });
                return;
            }

            // Stuur de gegevens terug, zonder het wachtwoord of andere gevoelige informatie
            res.json({
                userId: user.user_id,
                email: user.email,
                username: user.username, // Zorg dat username wordt teruggegeven
                street: user.street,
                housenumber: user.housenumber,
                country: user.country,
                birthday: user.dateofBirth,
                gender: user.gender,
                // Voeg eventueel andere velden toe
            });
        } catch (error) {
            console.error("Error fetching user info:", error);
            res.status(500).json({ message: "Server error fetching user info." });
        }
    }

    /**
     * Werk de informatie van de ingelogde gebruiker bij
     *
     * @param req Request object
     * @param res Response object
     */
    public async updateUserInfo(req: Request, res: Response): Promise<void> {
        try {
            const userId: number = req.user!.user_id;
            const updateData: Partial<UserData> = req.body as Partial<UserData>;

            const connection: any = await getConnection();

            const fieldsToUpdate: string[] = [];
            const values: (string | number | Date)[] = [];

            if (updateData.name) {
                fieldsToUpdate.push("username = ?");
                values.push(updateData.name);
            }
            if (updateData.email) {
                fieldsToUpdate.push("email = ?");
                values.push(updateData.email);
            }
            if (updateData.password) {
                fieldsToUpdate.push("password = ?");
                values.push(updateData.password);
            }
            if (updateData.street) {
                fieldsToUpdate.push("street = ?");
                values.push(updateData.street);
            }
            if (updateData.housenumber) {
                fieldsToUpdate.push("houseNumber = ?");
                values.push(updateData.housenumber);
            }
            if (updateData.country) {
                fieldsToUpdate.push("country = ?");
                values.push(updateData.country);
            }
            if (updateData.birthday) {
                fieldsToUpdate.push("dateofBirth = ?");
                values.push(updateData.birthday);
            }
            if (updateData.gender) {
                fieldsToUpdate.push("gender = ?");
                values.push(updateData.gender);
            }

            if (fieldsToUpdate.length === 0) {
                res.status(400).json({ message: "No valid fields provided for update." });
                return;
            }

            values.push(userId);

            const query: string = `UPDATE user SET ${fieldsToUpdate.join(", ")} WHERE user_id = ?`;

            await queryDatabase(connection, query, ...values);

            res.json({ message: "User information updated successfully." });
        } catch (error) {
            console.error("Error updating user info:", error);
            res.status(500).json({ message: "Server error updating user info." });
        }
    }
}
