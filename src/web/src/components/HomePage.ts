import { GameItem } from "@shared/types/GameItem";
import { css, html, LitElement, TemplateResult } from "lit";
import { customElement, property} from "lit/decorators.js";


/***
 * This is the page that handles the front-end and basic functions for the homepage 
*/


@customElement ("home-page")
export class HomePage extends LitElement {

    public static styles = css` 

    
        .mainGame {
        width: 100%;
        margin-down: 20px;
        padding-bottom: 30px;
  
        }
        .homepage-image {

            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: center;
            height: 100vh;
            padding: 0;
            object-fit: cover;
        }

        main:has(.homepage-image) {
                padding: 20px;
                align-items: center;
        }

        img.mainImage {
                margin-top: 20px;
                width: 100%;
                height: 70vh;
                object-fit: cover;
                filter: brightness(50%);
                position: relative;
                background-color: #E6E6E6;
        }

        .imageContainer {
                position: relative;
                text-align: center;
                color: #ECAE20;         
        }

        .mainImageName {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 50px;
                color: white;
        }

        img.arrows {
                position: absolute;
                top: 50%;
                transform: translate(0%, -50%);
        }

        .nextArrow {
                right: 0.5%;
        }

        .previousArrow {
            left: 0.5%;
        }

        .MoreInfoButton {
        width: 90%;
        background-color: #ecae20;
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        transition: background-color 0.3s ease;
        text-align: center;
        display: block;
        margin: auto;
        
        }
    
        .game-container {
        width: 100%;
        height: 300px;
        background-color: #ecae20;
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        text-align: center;
        display: block;
        margin: auto;
        }

        .Games {
            height: 300px;
        } 


        .Game-item {
        border: 2px solid;
        height: 300px;
        float: left;
        width: 16%;
        margin-top: 20px;
        padding-left: 1%;
        margin-left: 3%;
        padding-right: 2%;
        margin-bottom: 20px
        flex-direction: column;
        display: flex;
        background-color: lightgrey;
        }

        .gg {
            width: 25%
            background-color: yellow;
        }

        
        .FourGames {
            width: 24%;
            float: left;
            height: 300px;
            border: 2px solid;
            background-color: grey;
            display: block;
        }
    
        .FourGamesImage {
        width: 150px;
        height: 150px;
        object-fit: cover;
        border-radius: 8px;
        margin-bottom: 10px;
        }

        .Game-item:hover {
        transform: translateY(-5px);
        background-color: yellow

        }



    `;


    

    @property()
    public games: GameItem[] = [];

    @property()
    public mainGame: GameItem| undefined;

    public gamesId: GameItem[] = [];
    public idGame: number = 0; 
    public rightNumberId1: any = [];
    public rightNumberId2: any = [];
    public rightNumberId3: any = [];
    public rightNumberId4: any = [];
    private _timer: number | null = null;

    public game1: GameItem | undefined;
    public game2: GameItem | undefined ;
    public game3: GameItem | undefined ;
    public game4: GameItem | undefined;


    // this is the main homepage html 
    public render(): TemplateResult {

        const GameItems: TemplateResult[] = this.games.map((e) => this.renderGameData(e));
    
        //console.log("this works at least");

        if (GameItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft...</div> `;
            
        }
    
        return html`
            <div class="mainGame" >
                <img class="mainImage" src="${this.mainGame?.thumbnail_url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSepsgK7vOX3x5P5Qzc6LMwgh0Vo0wpVj4MseSwUGztug&s"}">
                <img class="arrows previousArrow" src="/assets/img/previousArrow.png" @click="${(): void => {this.leftArrow(); this.timerOff();}}">
                <div class="mainImageName">${this.mainGame?.name}</div>
                <img class="arrows nextArrow" src="/assets/img/nextArrow.png" @click="${(): void => {this.rightArrow(); this.timerOff();}}">
                <button class="button MoreInfoButton" >More information</button>
            </div>
            <div class="game-container">
                <div class= "Games">  ${GameItems}</div>
            </div>

            <div>
            <h1>"merchandise"</h1>
            </div>
        `;

    
    }

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.handlingData4games();
        this.mainImageSelector();
        this.timerSelectedColor();

    }

    public async updated(changedProperties: Map<string | number | symbol, unknown>): Promise<void> {
        super.updated(changedProperties);

        await this.updateComplete;
        // Call your function here to manipulate the DOM after the render
        this.highlightMainData();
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

        const rightNumberId: any = this.gamesId.at(33);
        console.log (rightNumberId);

    }

    public renderIds(): any{
        // makes sure the games.length gets generated first.
        const maxNumber: number = this.gamesId.length - 1;
        const rndInt: number = Math.floor(Math.random() * maxNumber) + 1;
        this.idGame = rndInt;
       
    }


    public async renders4UniqueIds(): Promise<void> {
        await this.handlingData();
        const generatedIds: number[] = [];  // Array to store the unique game IDs

        let GameId1 : number = 0;
        let GameId2 : number = 0;
        let GameId3 : number = 0;
        let GameId4 : number = 0;
    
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
        GameId1 = await generateUniqueId();
        generatedIds.push(GameId1);  // Store the unique ID in the array
    
        GameId2 = await generateUniqueId();
        generatedIds.push(GameId2);
    
        GameId3 = await generateUniqueId();
        generatedIds.push(GameId3);
    
        GameId4 = await generateUniqueId();
        generatedIds.push(GameId4);
    
        // Log the unique game IDs
        console.log(GameId1, GameId2, GameId3, GameId4, "different places for the numbers");

        this.rightNumberId1 = this.gamesId.at(GameId1);
        this.rightNumberId2 = this.gamesId.at(GameId2);
        this.rightNumberId3 = this.gamesId.at(GameId3);
        this.rightNumberId4 = this.gamesId.at(GameId4);
        console.log (this.rightNumberId1.item_id, this.rightNumberId2.item_id, this.rightNumberId3.item_id, this.rightNumberId4.item_id, "these are the real id's");
    }
    



    public async fetchData4Games(): Promise<GameItem[] | undefined> {
        await this.renders4UniqueIds();

        const gameId1: any = this.rightNumberId1.item_id;  
        const gameId2: any = this.rightNumberId2.item_id;  
        const gameId3: any = this.rightNumberId3.item_id;  
        const gameId4: any = this.rightNumberId4.item_id; 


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
        
        // assign fetched games to the state
       this.games = result;
    
    
       // Assign each game to a separate variable
        this.game1 = result[0];
        this.game2 = result[1];
        this.game3 = result[2];
        this.game4 = result[3];
    
        console.log( "handling 4");
        console.log(result);
    }



    private mainImageSelector(): any{
        this.mainGame = this.games[0];
    }


    public rightArrow(): any {

        this.deleteHighlight();
        if (this.mainGame === this.games[0]) {
            this.mainGame = this.games[1];
        }
        else if (this.mainGame === this.games[1]){
            this.mainGame = this.games[2];
        }
        else if (this.mainGame === this.games[2]){
            this.mainGame = this.games[3];
        }
        else if (this.mainGame = this.games[3]){
            this.mainGame = this.games[0];
        }

    }

    public leftArrow(): any {

        this.deleteHighlight();
        if (this.mainGame === this.games[0]) {
            this.mainGame = this.games[3];
        }
        else if (this.mainGame === this.games[1]){
            this.mainGame = this.games[0];
        }
        else if (this.mainGame === this.games[2]){
            this.mainGame = this.games[1];
        }
        else if (this.mainGame === this.games[3]){
            this.mainGame = this.games[2];
        }
  
    }

    private timerSelectedColor(): void {
        this._timer = window.setTimeout(() => {
        this.rightArrow();

        this.timerSelectedColor();
        }, 5000);
    }

    private timerOff(): void {
        if (this._timer !== null) {
            clearTimeout(this._timer);
            this._timer = null;
        }
    } 


  

    private highlightMainData(): void {

        if (this.mainGame?.item_id === undefined) {
        
        } else {
            const safeId: number =this.mainGame.item_id;
            //const Test: string = "gfg";
            const safeString:string = `#game-${safeId}`/** `#game-${safeId.toString(2)}`;*/;

            const elem: HTMLElement | null = this.renderRoot.querySelector(safeString);

            if (elem === null) {
                console.log ("couldn't find html element named gfg");
            } else if (elem !== null){

                elem.classList.add("gg");
                console.log(elem.classList);
            }
        }
        
    }

    private deleteHighlight(): void {
        if (this.mainGame?.item_id === undefined) {
        
        } else {
            const safeId: number =this.mainGame.item_id;
            //const Test: string = "gfg";
            const safeString:string = `#game-${safeId}`/** `#game-${safeId.toString(2)}`;*/;

            const elem: HTMLElement | null = this.renderRoot.querySelector(safeString);

            if (elem === null) {
            } else if (elem !== null){
                elem.classList.remove("gg");
                console.log(elem.classList);
            }
        }
        
    }


    private  renderGameData( games: GameItem): TemplateResult {
    
        if (! games.thumbnail_url) {
            console.log("image is not found");
            games.thumbnail_url = "/assets/img/logo.png";
        }

        
        return html`
            <div class = "FourGames,  ${this.mainGame?.item_id}"  id= "game-${games.item_id}">
            <div class ="Game-item" @click=${(): void => {
                    this.mainGame = games;
                    this.timerOff();
                }}>
                <h4>${games.name}</h4>
                <img class = "FourGamesImage" src="${games.thumbnail_url}" alt="Logo" />
            </div>
            </div>
        `;
    }


}

