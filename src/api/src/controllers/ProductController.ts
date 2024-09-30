import { GameItem } from "@shared/types/GameItem";
import { getConnection, queryDatabase } from "../services/databaseService";

export class ProductController { 

     /***
    * @param req Request object 
    * @param res Response object 
    */

    public GetAllGames (): void {

        let connection: any = null 


        try {
            
            connection = await getConnection();

            const queryItems: any = await queryDatabase (connection, "SELECT item_id FROM games ");

            const GameIds: any = queryItems[]



            const queryGames: string = "SELECT * FROM item WHERE id = ?", 
            
        }
        

    }
}