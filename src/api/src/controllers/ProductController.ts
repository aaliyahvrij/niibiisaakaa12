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

            const queryItems: string = await queryDatabase (connection, "SELECT * FROM items WHERE type = 'game' ");

            const GameIds: string = queryItems;

            console.log(queryItems);

            res.status(200).json(GameIds); 
        }
        catch (error){
            console.error("error fetching games");
            res.status(500).json({message: "An error has occurred while fetching the games"});

        }
    } 
}
