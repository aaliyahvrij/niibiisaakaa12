import { GameItem } from "@shared/types/GameItem";
import { css, html, LitElement, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
//import { MerchPage } from "./MerchPage";


/***
 * This is the page that handles the front-end and basic functions for the homepage 
*/



@customElement("home-page")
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
                height: 50px;
                position: absolute;
                top: 122%;
                transform: translate(0%, -50%);
        }

        .nextArrow {
                right: 0.5%;
        }

        .previousArrow {
            left: 0.5%;
        }

        .img.arrows:hover{
            height: 60px;
        }

        .MoreInfoButton {
        margin-left: 20px;
        position: absolute;
        top: 83%;
        width: 20%;
        background-color: rgba(236, 174, 32, 1);
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        transition: background-color 0.3s ease;
        text-align: center;
        display: block;
        font-weight: bold;
        
        }
    
        .game-container {
        width: 100%;
        height: 300px;
        background-color: lightgrey;
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        text-align: center;
        display: block;
        margin: auto;
        z-index: -1;
        }

        .Games {
            height: 250px;
        } 


        .Game-item {
        border: 2px solid;
        height: 300px;
        float: left;
        width: 16%;
        margin-top: 5px;
        padding-left: 1%;
        margin-left: 3%;
        padding-right: 2%;
        margin-bottom: 20px
        flex-direction: column;
        position: flex;
        }




        .FourGames {
            width: 24%;
            margin-left: 5px;
            float: left;
            height: 300px;
            border: 2px solid;
            display: block;
            background-color: white;
            position: flex;
        }

        .gg {
           background-color: rgba(255, 232, 163, 0.7);
           hight: 300px;
           object-fit: cover;
        }
    
        .FourGamesImage {
        width: 150px;
        height: 150px;
        float: center;
        object-fit: cover;
        border-radius: 8px;
        margin-top: 5px;
        position: flex;
        }

        .NameOfFour {
        margin-top: 50px;  
        margin-left: 4px;
        float: center;
        padding-bottom: 75px
        }       


        .Game-item:hover {
        transform: translateY(-5px);
        background-color: rgba(255, 232, 163, 0.7);

        }

        .merchContainer {
        width: 100%;
        height: 300px;
        background-color: lightgrey;
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        text-align: center;
        display: block;
        margin: auto;
        z-index: -1;
        
        }

        .merch-item {
        height: 290px;
        float: left;
        width: 80%;
        margin-top: 5px;
        padding-left: 1%;
        margin-left: 3%;
        padding-right: 2%;
        margin-bottom: 20px
        flex-direction: column;
        position: flex;
        }

        .merch {
        height: 300px;
        float: left;
        width: 80%;
        margin-top: 5px;
        padding-left: 1%;
        margin-left: 5%;
        padding-right: 2%;
        margin-bottom: 20px
        flex-direction: column;
        position: flex;
        background-color: white;
        }

        .merch-item:hover{
            background-color: rgba(255, 232, 163, 0.7);
            z-index: 4;
        }

        .FourGames:hover{
            background-color: rgba(255, 232, 163, 0.7);
        }



    `;




    
    @state()
    //private _currentPage: RouterPage = RouterPage.Home;

    @property()
    public games: GameItem[] = [];
    public merchTypes: string[] = [];

    @property()
    public merch: GameItem[] = [];

    @state()
    private mainGame: GameItem | undefined;
    private _timer: number | null = null;




    // this is the main html for the homepage html 
    public render(): TemplateResult {

        const GameItems: TemplateResult[] = this.games.map((e) => this.renderGameData(e));
        const MerchItems: TemplateResult[] = this.merch.map((e) => this.renderingMerchDate(e));

        if (GameItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft...</div> `;

        }

        return html`
            <div class="mainGame" >
                <img class="mainImage" src="${this.mainGame?.thumbnail_url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSepsgK7vOX3x5P5Qzc6LMwgh0Vo0wpVj4MseSwUGztug&s"}">
                <div class="mainImageName">${this.mainGame?.name}</div>
                <button class="button MoreInfoButton" >More information</button>
            </div>
            <img class="arrows previousArrow" src="/assets/img/previousArrow.png" @click="${(): void => { this.leftArrow(); this.timerOff(); }}">
            <div class="game-container">
                <div class= "Games">  ${GameItems}</div>
            </div>
            <img class="arrows nextArrow" src="/assets/img/nextArrow.png" @click="${(): void => { this.rightArrow(); this.timerOff(); }}">

            <div>
                <h1>merchandise</h1>
                <div class= "game-container">
                <div class = "merchandise">  ${MerchItems} </div>
                </div>
            </div>
        `;


    }

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.handlingData4games();
        await this.handlingData4Merch();
        this.mainImageSelector();
        this.timerSelectedColor();

    }

    public async updated(changedProperties: Map<string | number | symbol, unknown>): Promise<void> {
        super.updated(changedProperties);

        await this.updateComplete;
        // Call your function here to manipulate the DOM after the render
        this.highlightMainData();
    }


    public async fetchData4Games(): Promise<GameItem[] | undefined> {
        //fetch makes it a get request 
        console.log("fetching data");
        const response: Response = await fetch("http://localhost:3001/GetRandomGames"); // this is an temporary solution to the problem i am having with fetching Data from the database, it is to be changed before being deployed the website!!

        // response ok is a status of 200 given by the endpoint
        if (!response.ok) {
            console.error(response, "didn't get a response");

            return undefined;
        }

        return (await response.json()) as GameItem[];
    }


    public async handlingData4games(): Promise<void> {
        const result: GameItem[] | undefined = await this.fetchData4Games();


        if (!result) {
            console.log("couldn't fetch data", result);
            return;
        }

        // assign fetched games to the state
        this.games = result;

        console.log("handling 4");
        console.log(result);
    }

    public async fetchData4Merch(): Promise<GameItem[] | undefined> {
        //fetch makes it a get request 
        console.log("fetching data");
        const response: Response = await fetch("http://localhost:3001/GetRandomMerch"); // this is an temporary solution to the problem i am having with fetching Data from the database, it is to be changed before being deployed the website!!

        // response ok is a status of 200 given by the endpoint
        if (!response.ok) {
            console.error(response, "didn't get a response");

            return undefined;
        }

        return (await response.json()) as GameItem[];
    }


    public async handlingData4Merch(): Promise<void> {
        const result: GameItem[] | undefined = await this.fetchData4Merch();


        if (!result) {
            console.log("couldn't fetch data", result);
            return;
        }

        // assign fetched games to the state
        this.merch = result;

        console.log("handling 4");
        console.log(result);
    }


    // sets the main image to the first game when page is just rendered 
    private mainImageSelector(): any {
        this.mainGame = this.games[0];
    }


    // handles the chance of the main game
    public rightArrow(): any {

        this.deleteHighlight();
        if (this.mainGame === this.games[0]) {
            this.mainGame = this.games[1];
        }
        else if (this.mainGame === this.games[1]) {
            this.mainGame = this.games[2];
        }
        else if (this.mainGame === this.games[2]) {
            this.mainGame = this.games[3];
        }
        else if (this.mainGame = this.games[3]) {
            this.mainGame = this.games[0];
        }

    }


    public leftArrow(): any {

        this.deleteHighlight();
        if (this.mainGame === this.games[0]) {
            this.mainGame = this.games[3];
        }
        else if (this.mainGame === this.games[1]) {
            this.mainGame = this.games[0];
        }
        else if (this.mainGame === this.games[2]) {
            this.mainGame = this.games[1];
        }
        else if (this.mainGame === this.games[3]) {
            this.mainGame = this.games[2];
        }

    }

    //trigger change of the main game every 5 seconds
    private timerSelectedColor(): void {
        this._timer = window.setTimeout(() => {
            this.rightArrow();

            this.timerSelectedColor();
        }, 5000);
    }

    // when clicked on game it stop the automatic movement
    private timerOff(): void {
        if (this._timer !== null) {
            clearTimeout(this._timer);
            this._timer = null;
        }
    }


    // finds the right game to highlight and pusses a class so it will be highlighted
    private highlightMainData(): void {

        if (this.mainGame?.item_id === undefined) {

        } else {
            const safeId: number = this.mainGame.item_id;
            //const Test: string = "gfg";
            const safeString: string = `#game-${safeId}`/** `#game-${safeId.toString(2)}`;*/;

            const elem: HTMLElement | null = this.renderRoot.querySelector(safeString);

            if (elem === null) {
                console.log("couldn't find html element named gfg");
            } else if (elem !== null) {

                elem.classList.add("gg");

            }
        }

    }

    // makes sure an games doesn't stay highlighted
    private deleteHighlight(): void {
        if (this.mainGame?.item_id === undefined) {
            console.log("The main game doesn't exist ");
        } else {
            const safeId: number = this.mainGame.item_id;
            //const Test: string = "gfg";
            const safeString: string = `#game-${safeId}`;

            const elem: HTMLElement | null = this.renderRoot.querySelector(safeString);

            if (elem === null) {
            } else if (elem !== null) {
                elem.classList.remove("gg");

            }
        }

    }


    private renderGameData(games: GameItem): TemplateResult {

        if (!games.thumbnail_url) {
            console.log("image is not found");
            games.thumbnail_url = "/assets/img/logo.png";
        }


        return html`
            <div class = "FourGames">
                <div class ="Game-item, ${this.mainGame?.item_id}"  id= "game-${games.item_id}" @click=${(): void => {
                this.mainGame = games;
                this.timerOff();
            }}>
                    <img class = "FourGamesImage" src="${games.thumbnail_url}" alt="Logo" />
                    <h4 class = "NameOfFour">${games.name}</h4>
                </div>
            </div>
        `;


    }

    
    private renderingMerchDate(merch: GameItem): TemplateResult {

        if (merch.thumbnail_url === "NOT NULL") {
            console.log("image is not found");
            console.log("couldn't find picture");

            if (merch.name.includes("Hoodie")) {
                merch.thumbnail_url = "/assets/img/hoodie.png";
            } else if (merch.name.includes("Mug")) {
                merch.thumbnail_url = "/assets/img/cartoon-blue-coffee-cup-with-handle_1035778-10693.png";
            } else if (merch.name.includes("T-Shirt")) {
                merch.thumbnail_url ="/assets/img/t-shirt.png";
            } else {
                merch.thumbnail_url = "/assets/img/logo.png";
            }
        } 

        if (merch.thumbnail_url !== "NOT NULL") {
            console.log(merch.thumbnail_url); 
        }



        return html`
            <div class = "FourGames">
                <div class ="merch-item" @click=${(): void => {
            }}>
                    <img class = "FourGamesImage" src="${merch.thumbnail_url}" alt="Logo" />
                    <h4 class = "NameOfFour">${merch.name}</h4>
                </div>
            </div>
        `;


    }
    private renderMerchData(): TemplateResult {

        return html`
        <div class ="merchContainer">
            <div class= "merch">
                <h1>t-shirt</h1>
                <img class = "FourGamesImage" src="/assets/img/t-shirt.png" alt="Logo" />
            </div>
            <div class = "merch">
                <h1>hoodie</h1>
                <img class = "FourGamesImage" src="/assets/img/hoodie.png" alt="Logo" />
            </div>
            <div class = "merch">
                <h1>mugs<h1>
                <img class = "FourGamesImage" src="/assets/img/cartoon-blue-coffee-cup-with-handle_1035778-10693.png" alt="Logo" />
            </div>

        </div>
        
        `;
    }


}

