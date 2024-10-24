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

    public async getMerchTypes (_ : Request, res: Response): Promise<void> {
  
        let connection: any = null;

        try {
            
            connection = await getConnection();

            const queryItems: string = await queryDatabase (connection, "SELECT * FROM merch_category ");

            const merchTypes: string = queryItems;

            console.log(queryItems);

            res.status(200).json(merchTypes); 
        }
        catch (error){
            console.error("error fetching games");
            res.status(500).json({message: "An error has occurred while fetching the games"});

        }
    }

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

            //Generate 4 random unique gameIDs
            let idGame: number = 0;


            function renderIds(): any {
                const maxNumber: number = queryItems.length - 1;
                const rndInt: number = Math.floor(Math.random() * maxNumber) + 1;
                idGame = rndInt;

            }
            const generatedIds: number[] = [];  // Array to store the unique game IDs

            let GameId1: number = 0;
            let GameId2: number = 0;
            let GameId3: number = 0;
            let GameId4: number = 0;

            // Helper function to make sure all the id's are unique 
            async function generateUniqueId(): Promise<number> {
                let newId: number;

                do {
                    await renderIds();  // Generates the next game ID and stores it in this.idGame
                    newId = idGame;     // Assign the newly generated game ID to newId
                } while (generatedIds.includes(newId));  // Regenerate if the ID is already in the array

                return newId;  // Return the unique ID
            };
            
    
            // Generate unique IDs and assign them
            GameId1 = await generateUniqueId();
            generatedIds.push(GameId1);  // Store the unique ID in the array

            GameId2 = await generateUniqueId();
            generatedIds.push(GameId2);

            GameId3 = await generateUniqueId();
            generatedIds.push(GameId3);

            GameId4 = await generateUniqueId();
            generatedIds.push(GameId4);

            /**for (let i: number = 1; i <5; i++) {
                GameId1 = await generateUniqueId();
                generatedIds.push(GameId1);  // Store the unique ID in the array
            }*/

            // get the ids that are comptabele with the random number 
            console.log(GameId1, GameId2, GameId3, GameId4, "different places for the numbers");

            const rightNumberId1: any = queryItems.at(GameId1);
            const rightNumberId2: any = queryItems.at(GameId2);
            const rightNumberId3: any = queryItems.at(GameId3);
            const rightNumberId4: any = queryItems.at(GameId4);


            //Fetch details for those 4 unique game IDs
            const queryGames: string = await queryDatabase(connection, "SELECT item_id, name, thumbnail_url FROM item WHERE item_id IN (?, ?, ?, ?) ",
                rightNumberId1.item_id, rightNumberId2.item_id, rightNumberId3.item_id, rightNumberId4.item_id);

            const gameDetails: string = queryGames;

            // makes sure all the games are there 
            if (queryGames.length !== 4) {
                res.status(500).json("couldn't fetch all four games");
            }


            // Return the game details to the client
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

    
    public async GetRandomMerchandise(_: Request, res: Response): Promise<void> {
        let connection: any = null;

        try {
            connection = await getConnection();

            // Step 1: Fetch all game IDs
            const queryItems: string[] = await queryDatabase(connection, "SELECT item_id FROM item WHERE type = 'merch'");

            if (queryItems.length < 4) {
                res.status(400).json({ message: "Not enough games available to select 4 unique ones." });
                return;
            }

            //Generate 4 random unique gameIDs
            let idGame: number = 0;


            function renderIds(): any {
                const maxNumber: number = queryItems.length - 1;
                const rndInt: number = Math.floor(Math.random() * maxNumber) + 1;
                idGame = rndInt;

            }
            const generatedIds: number[] = [];  // Array to store the unique game IDs

            let GameId1: number = 0;
            let GameId2: number = 0;
            let GameId3: number = 0;
            let GameId4: number = 0;

            // Helper function to make sure all the id's are unique 
            async function generateUniqueId(): Promise<number> {
                let newId: number;

                do {
                    await renderIds();  // Generates the next game ID and stores it in this.idGame
                    newId = idGame;     // Assign the newly generated game ID to newId
                } while (generatedIds.includes(newId));  // Regenerate if the ID is already in the array

                return newId;  // Return the unique ID
            };
            
    
            // Generate unique IDs and assign them
            GameId1 = await generateUniqueId();
            generatedIds.push(GameId1);  // Store the unique ID in the array

            GameId2 = await generateUniqueId();
            generatedIds.push(GameId2);

            GameId3 = await generateUniqueId();
            generatedIds.push(GameId3);

            GameId4 = await generateUniqueId();
            generatedIds.push(GameId4);

            /**for (let i: number = 1; i <5; i++) {
                GameId1 = await generateUniqueId();
                generatedIds.push(GameId1);  // Store the unique ID in the array
            }*/

            // get the ids that are comptabele with the random number 
            console.log(GameId1, GameId2, GameId3, GameId4, "different places for the numbers");

            const rightNumberId1: any = queryItems.at(GameId1);
            const rightNumberId2: any = queryItems.at(GameId2);
            const rightNumberId3: any = queryItems.at(GameId3);
            const rightNumberId4: any = queryItems.at(GameId4);


            //Fetch details for those 4 unique game IDs
            const queryGames: string = await queryDatabase(connection, "SELECT item_id, name, thumbnail_url FROM item WHERE item_id IN (?, ?, ?, ?) ",
                rightNumberId1.item_id, rightNumberId2.item_id, rightNumberId3.item_id, rightNumberId4.item_id);

            const gameDetails: string = queryGames;

            // makes sure all the games are there 
            if (queryGames.length !== 4) {
                res.status(500).json("couldn't fetch all four games");
            }


            // Return the game details to the client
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


