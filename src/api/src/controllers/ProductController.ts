//import { GameItem } from "@shared/types/GameItem";
import { getConnection, queryDatabase } from "../services/databaseService";
import { Request, Response } from "express";

export class ProductController { 

     /***
      * Fetches all the games from the database 
    * @param req Request object 
    * @param res Response object 
    * @returns {promise<void>}
    */
     public async GetAllGames (_ : Request, res: Response): Promise<void> {

        let connection: any = null;

        try {
            
            connection = await getConnection();

            const queryItems: string = await queryDatabase (connection, "SELECT item_id FROM item WHERE type = 'game' ");

            const GameIds: string = queryItems;

            console.log(queryItems);

            res.status(200).json(GameIds); 
        }
        catch (error){
            console.error("error fetching games");
            res.status(500).json({message: "An error has occurred while fetching the games"});

        }
    } 

    public async GetGameById (req : Request, res: Response): Promise<void> {
        const {gameId1} = req.params;
        const {gameId2} = req.params;
        const {gameId3} = req.params;
        const {gameId4} = req.params; // Extract userId from the URL parameters
        let connection: any = null;

        if (! gameId1 || ! gameId2 || ! gameId3 || ! gameId4 ) {
            console.error("Couldn't get the id out of the params");
            res.status(200);
        }
        try {
            
            connection = await getConnection();

            const queryItems: string = await queryDatabase (connection, "SELECT item_id, name, thumbnail_url FROM item WHERE item_id IN (?, ?, ?, ?) ",
                gameId1, gameId2, gameId3, gameId4);

            const GamesHomePage: string = queryItems;

            console.log(queryItems);

            res.status(200).json(GamesHomePage); 
        }
        catch (error){
            console.error("error fetching games");
            res.status(500).json({message: "An error has occurred while fetching the games"});

        }
    } 
}
