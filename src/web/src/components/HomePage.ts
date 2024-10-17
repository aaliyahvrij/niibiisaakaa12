import { GameItem } from "@shared/types/GameItem";
import { css, html, LitElement, TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";

/***
 * This is the page that handles the front-end and basic functions for the homepage 
*/


@customElement ("home-page")
export class HomePage extends LitElement {

    public static styles = css` 

        

   /* Individual item styling */
    .Game-item {
        float: left;
        width: 20%;
        padding: 5px;
        flex-direction: column;
        display: flex;
        background-color: #f9f9f9;
        border-radius: 10px;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s ease;
}

    .game-container {
        content: "";
        clear: both;
        display: table;
}

    .FourGamesImage {
        width: 150px;
        height: 150px;
        object-fit: cover;
        border-radius: 8px;
        margin-bottom: 10px;
    }

    .order-item:hover {
        transform: translateY(-5px);
    }

     `;


    @state()
    public games: GameItem[] = [];
    public gamesId: GameItem[] = [];
    public idGame: number = 0; 
    public GameId1 : number = 0;
    public GameId2 : number = 0;
    public GameId3 : number = 0;
    public GameId4 : number = 0;
    public game1: GameItem | undefined;
    public game2: GameItem | undefined ;
    public game3: GameItem | undefined ;
    public game4: GameItem | undefined;


    // this is the main homepage html 
    public render(): TemplateResult {

        const GameItems: TemplateResult[] = this.games.map((e) => this.renderGameData(e));
    
        console.log("this works at least");

        if (GameItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft...</div> `;
            
        }

        return html`
            <div class="game-container">
                <div class="game-items">${GameItems}</div>
            </div>
        `;
    }

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.handlingData4games();
    }


    // this is an function that handles the rendering of an id of an game
    public async fetchData(): Promise<GameItem[] | undefined> {
       
        //fetch makes it a get request 
        const response: Response = await fetch("http://localhost:3001/GetAllGames"); // this is an temporary solution to the problem i am having with fetching Data from the database, it is to be changed before being deployed the website!!
        
        // response ok is a status of 200 given by the endpoint
        if (!response.ok) {
            console.error(response, "didn't get a response");
        
            return undefined;
        }
         
        return (await response.json()) as GameItem[];
    }

    public async handlingData(): Promise<void> {
        const result: GameItem[] | undefined = await this.fetchData();


        if (! result){
            console.log("couldn't fetch data", result);
            return;
        }

        this.gamesId = result;

    }

    public renderIds(): any{
        // makes sure the games.length gets generated first.
        const maxNumber: number = this.gamesId.length;
        const rndInt: number = Math.floor(Math.random() * maxNumber) + 1;
        this.idGame = rndInt;
       
    }


    public async renders4UniqueIds(): Promise<void> {
        await this.handlingData();
        const generatedIds: number[] = [];  // Array to store the unique game IDs
    
        // Helper function to make sure all the id's are unique 
        const  generateUniqueId: any = async (): Promise<number> => {
            let newId: number;
    
            do {
                await this.renderIds();  // Generates the next game ID and stores it in this.idGame
                newId = this.idGame;     // Assign the newly generated game ID to newId
            } while (generatedIds.includes(newId));  // Regenerate if the ID is already in the array
    
            return newId;  // Return the unique ID
        };
    
        // Generate unique IDs and assign them
        this.GameId1 = await generateUniqueId();
        generatedIds.push(this.GameId1);  // Store the unique ID in the array
    
        this.GameId2 = await generateUniqueId();
        generatedIds.push(this.GameId2);
    
        this.GameId3 = await generateUniqueId();
        generatedIds.push(this.GameId3);
    
        this.GameId4 = await generateUniqueId();
        generatedIds.push(this.GameId4);
    
        // Log the unique game IDs
        console.log(this.GameId1, this.GameId2, this.GameId3, this.GameId4, "differant ids");
    }
    


    public async fetchData4Games(): Promise<GameItem[] | undefined> {
        await this.renders4UniqueIds();

        const gameId1: any = this.GameId1;  
        const gameId2: any = this.GameId2;  
        const gameId3: any = this.GameId3;  
        const gameId4: any = this.GameId4; 

        //fetch makes it a get request 
        const response: Response = await fetch(`http://localhost:3001/GetGameById/${gameId1}$/${gameId2}$/${gameId3}$/${gameId4}$`); // this is an temporary solution to the problem i am having with fetching Data from the database, it is to be changed before being deployed the website!!
        
        // response ok is a status of 200 given by the endpoint
        if (!response.ok) {
            console.error(response, "didn't get a response");
        
            return undefined;
        }
         

        return (await response.json()) as GameItem[];
    }


    public async handlingData4games(): Promise<void> {
        const result: GameItem[] | undefined = await this.fetchData4Games();


        if (! result){
            console.log("couldn't fetch data", result);
            return;
        }
        
        // assing fechted games to the state
       this.games = result;
    
    
       // Assign each game to a separate variable
        this.game1 = result[0];
        this.game2 = result[1];
        this.game3 = result[2];
        this.game4 = result[3];
    
        //console.log("Game 1:", this.game1);
        //console.log("Game 2:", this.game2);
        //console.log("Game 3:", this.game3);
        //console.log("Game 4:", this.game4);

        console.log( "handling 4");
        console.log(result);
    }



    private  renderGameData( games: GameItem): TemplateResult {
    
        if (! games.thumbnail_url) {
            console.log("image is not found");
            games.thumbnail_url = "/assets/img/logo.png";
        }

        console.log("got everything out of the database");

        return html`
            <div class="Game-item">
                <h4>${games.name}</h4>
                <img class = "FourGamesImage" src="${games.thumbnail_url}" alt="Logo" />
                <button class="infoButton">More info</button>
            </div>
        `;
    }


}

