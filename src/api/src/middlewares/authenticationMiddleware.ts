import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { CustomJwtToken } from "../types/jwt";
import { users } from "../fakeDatabase";

/**
 * Handles token-based authentication. If the token is valid, the user object is added to the request object.
 * If the token is invalid, a 401 error is returned.
 *
 * @param req - Request object
 * @param res - Response object
 *
 * @returns NextFunction | Status 401
 */
export function handleTokenBasedAuthentication(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const authenticationToken: string | undefined = req.headers["authorization"]?.split(" ")[1];

    // Check if there is a token
    if (!authenticationToken) {
        res.status(401).send("Unauthorized");

        return;
    }

    // Check if the token is valid
    let jwtToken: CustomJwtToken | undefined;

    try {
        jwtToken = jwt.verify(authenticationToken, process.env.JWT_SECRET_KEY) as { user_id: number }; // Verifieer en zorg dat het de user_id bevat
    } catch (err) {
        res.status(401).json({ message: "Unauthorized: Invalid token" });
        return;
    }

    // Retrieve user from the fake database
    req.user = users.find((e) => e.id === jwtToken!.userId);

    // Zoek de gebruiker op basis van user_id
    try {
        const connection: any = await getConnection();
        const users: UserData[] = await queryDatabase<UserData[]>(
            connection,
            "SELECT * FROM user WHERE user_id = ?",
            jwtToken.user_id // Let op dat je user_id gebruikt
        );
        const user: UserData = users[0];

        if (!user) {
            res.status(401).json({ message: "Unauthorized: User not found" });
            return;
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Error in authentication middleware:", error);
        res.status(500).json({ message: "Server error during authentication" });
    }
}
