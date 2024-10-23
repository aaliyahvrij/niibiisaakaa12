//import { GameItem } from "@shared/types/GameItem";
import { getConnection, queryDatabase } from "../services/databaseService";
import { Request, Response } from "express";

export class ProductController { 

         /**
     * Fetches all game IDs, generates 4 unique game IDs, and returns their details
     * @param _ Request object
     * @param res Response object
     * @returns {Promise<void>}
     */
    public async GetRandomGames(_: Request, res: Response): Promise<void> {
        let connection: any = null;

        try {
            connection = await getConnection();

            // Step 1: Fetch all game IDs
            const queryItems: string[] = await queryDatabase(connection, "SELECT item_id FROM item WHERE type = 'game'");
            
            if (queryItems.length < 4) {
                res.status(400).json({ message: "Not enough games available to select 4 unique ones." });
                return;
            }

            // Step 2: Generate 4 unique random game IDs
            const uniqueGameIds: Set<string> = new Set();
            while (uniqueGameIds.size < 4) {
                const randomIndex = Math.floor(Math.random() * queryItems.length);
                uniqueGameIds.add(queryItems[randomIndex]); // Ensure unique IDs
            }

            const idsArray = Array.from(uniqueGameIds);
            console.log("Selected Game IDs:", idsArray);

            // Step 3: Fetch details for those 4 unique game IDs
            const gameDetailsQuery = `
                SELECT item_id, name, thumbnail_url
                FROM item
                WHERE item_id IN (?, ?, ?, ?)
            `;
            const gameDetails = await queryDatabase(connection, gameDetailsQuery, [idsArray[0], idsArray[1], idsArray[2], idsArray[3]]);
            
            console.log("Fetched Game Details:", gameDetails);

            // Step 4: Return the game details to the client
            res.status(200).json(gameDetails);
        } catch (error) {
            console.error("Error fetching games", error);
            res.status(500).json({ message: "An error occurred while fetching the games" });
        } finally {
            if (connection) {
                connection.release();
            }
        }
    }
}
}
