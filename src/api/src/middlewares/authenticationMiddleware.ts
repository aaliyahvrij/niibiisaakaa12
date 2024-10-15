import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getConnection, queryDatabase } from "../services/databaseService";
import { UserData } from "@shared/types";

export async function handleTokenBasedAuthentication(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const authenticationToken: string | undefined = req.headers["authorization"]?.split(" ")[1];

    if (!authenticationToken) {
        res.status(401).json({ message: "Unauthorized: No token provided" });
        return;
    }

    let jwtToken: { user_id: number } | undefined;

    try {
        jwtToken = jwt.verify(
            authenticationToken,
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
            process.env.JWT_SECRET_KEY as string
        ) as { user_id: number };
    } catch (err) {
        res.status(401).json({ message: "Unauthorized: Invalid token" });
        return;
    }

    if (!jwtToken || !jwtToken.user_id) {
        res.status(401).json({ message: "Unauthorized: No user_id in token" });
        return;
    }

    try {
        const connection: any = await getConnection();
        const users: UserData[] = await queryDatabase<UserData[]>(
            connection,
            "SELECT * FROM user WHERE user_id = ?",
            jwtToken.user_id
        );
        const user: UserData | undefined = users[0];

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
