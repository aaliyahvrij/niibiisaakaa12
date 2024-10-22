import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { GameItem } from "@shared/types/GameItem";
import { GameItemService } from "../services/GameItemService";

@customElement("game-page")
export class gamePage extends LitElement {
    @state() private games: GameItem[] = [];
    @state() private priceValue: number = 50;
    @state() private countMap: Map<number, number> = new Map();
    private gameItemService: GameItemService = new GameItemService();

    public static styles = css`
        :host {
            display: block;
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            color: #303655;
        }

        /* Header styling */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 4px;
            background-color: #fff;
            border-bottom: 1px solid #ddd;
        }

        .logo {
            display: flex;
            align-items: center;
        }

        .logo img {
            width: 80px;
        }

        /* Search bar */
        .search-bar {
            width: 300px;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
        }

        /* Navigation styling */
        nav a {
            margin: 0 15px;
            text-decoration: none;
            color: #303655;
            font-weight: bold;
        }

        /* Cart icon styling */
        .cart-icon {
            font-size: 24px;
            color: black;
            cursor: pointer;
        }

        /* Filter section styling */
        .filterSection {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            background-color: #303655;
            padding: 10px;
            margin-top: 10px;
            color: white;
        }

        .filterSection label {
            margin-right: 10px;
            font-weight: bold;
        }

        .filterSection select {
            padding: 5px;
            margin-right: 15px;
            border: none;
            border-radius: 4px;
            background-color: #303655;
            color: white;
            font-size: 16px;
        }

        /* Filter button styling */
        .filterSection button {
            background-color: #303655;
            color: white;
            padding: 5px 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }

        .filterSection button:hover {
            background-color: #505364;
        }

        .price-slider {
            display: flex;
            align-items: center;
        }

        .price-slider input[type="range"] {
            margin: 0 10px;
        }

        .price-value {
            margin-left: 10px;
            font-weight: bold;
        }

        .game-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr); /* Four equal columns */
            gap: 50px; /* Space between items */
            padding: 20px;
            list-style-type: none;
        }

        .game-grid li {
            background-color: rgba(255, 255, 255, 0.5);
            padding: 8px;
            border-radius: 5px;
            text-align: center;
            color: #1e1e1e;
            transition: transform 0.3s;
            width: 90%;
            position: relative;
        }
        .game-grid li:hover {
            background-color: rgba(255, 255, 255, 0.8);
            transform: scale(1.05);
        }

        .game-grid img {
            width: 50%;
            height: 120px;
            object-fit: cover;
            border-radius: 4px;
        }

        .game-grid h2 {
            font-size: 1em;
            margin: 5px 0;
        }

        .game-grid p {
            font-size: 0.8em;
            margin: 5px 0;
        }

        .game-grid .price {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 5px;
        }

        .infoButton {
            background-color: #303655;
            color: white;
            border: none;
            border-radius: 50px;
            padding: 5px 100px;
            cursor: pointer;
            margin-bottom: 10px;
        }

        .infoButton:hover {
            background-color: #505364;
        }

        .price {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 10px;
        }

        .price p {
            margin: 0;
        }

        /* Styling for the Add to Cart button */
        .game-grid button.add-to-cart {
            background-color: #ecae20;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            padding: 6px;
            font-size: 0.8em;
        }

        .game-grid button.add-to-cart:hover {
            background-color: #d8a817;
        }

        .counter {
            display: flex;
            justify-content: center;
            align-items: center;
            margin-top: 10px;
        }

        .countButton {
            background-color: #ecae20;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            padding: 5px 10px;
        }
    `;

    private addToCart(game: GameItem): void {
        this.countMap.set(game.item_id, 1); // Set count for this game to 1
        // Adjust cart service logic to handle games (if you have one)
        this.requestUpdate(); // Trigger re-render
    }

    private incrementItem(game: GameItem): void {
        const currentCount: number = this.countMap.get(game.item_id) || 0;
        this.countMap.set(game.item_id, currentCount + 1); // Increment the count
        this.requestUpdate();
    }

    private decrementItem(game: GameItem): void {
        const currentCount: number = this.countMap.get(game.item_id) || 0;
        if (currentCount > 0) {
            this.countMap.set(game.item_id, currentCount - 1); // Decrement the count
            if (currentCount - 1 === 0) {
                this.countMap.delete(game.item_id); // Remove the game if the count reaches 0
            }
        }
        this.requestUpdate();
    }

    // This function shortens the game descriptions
    private truncateDescription(description: string | undefined, maxSentences: number = 1): string {
        if (!description) {
            return ""; // Geef een lege string terug als de beschrijving undefined is
        }

        // Split de beschrijving in zinnen op basis van de punt (.)
        const sentences: string[] = description.split(".");

        // Geef alleen de eerste 'maxSentences' aantal zinnen terug en voeg '...' toe als er meer zinnen zijn
        const truncated: string =
            sentences.slice(0, maxSentences).join(". ") + (sentences.length > maxSentences ? "..." : "");

        return truncated;
    }

    // This function runs when the user picks a genre from the dropdown.
    private handleGenreChange(event: Event): void {
        const target: HTMLSelectElement = event.target as HTMLSelectElement;
        const selectedGenre: string = target.value;
        console.log(`Selected genre: ${selectedGenre}`);
        void this.fetchGames(selectedGenre); // Call the function to get the games
    }

    // It fetches all games or a default genre when the component loads
    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
        await this.fetchGames("all"); // Get all games or a default genre
    }

    // This function gets games based on the selected genre from the service.
    private async fetchGames(genre: string): Promise<void> {
        try {
            const games: GameItem[] = await this.gameItemService.getGamesByGenre(genre);
            this.games = games; // Zet de opgehaalde games
        } catch (error) {
            console.error("Error fetching games:", error);
            this.games = [];
        }
    }

    // Function to handle the change event on the price slider
    private handlePriceChange(event: Event): void {
        const target: HTMLInputElement = event.target as HTMLInputElement;
        this.priceValue = Number(target.value);
    }

    public render(): TemplateResult {
        return html`
            <div class="filterSection">
                <span>Filter:</span>
                <!-- Genre dropdown -->
                <label for="genre">Genre</label>
                <select id="genre" name="genre" @change="${this.handleGenreChange}">
                    <option value="all">All Genres</option>
                    <option value="adventure">Adventure</option>
                    <option value="puzzle">Puzzle</option>
                    <option value="fantasy">Fantasy</option>
                    <option value="action">Action</option>
                    <option value="rpg">RPG</option>
                    <option value="mystery">Mystery</option>
                    <option value="horror">Horror</option>
                </select>

                <!-- Rating dropdown met sterren -->
                <label for="rating">Rating</label>
                <select id="rating" name="rating">
                    <option value="1">☆☆☆☆☆</option>
                    <option value="2">★☆☆☆☆</option>
                    <option value="3">★★☆☆☆</option>
                    <option value="4">★★★☆☆</option>
                    <option value="5">★★★★☆</option>
                    <option value="6">★★★★★</option>
                </select>

                <div class="price-slider">
                    <label for="price">Price:</label>
                    <input
                        type="range"
                        id="price"
                        name="price"
                        min="0"
                        max="100"
                        value="${this.priceValue}"
                        @input="${this.handlePriceChange}"
                    />
                    <span class="price-value">€${this.priceValue}</span>
                </div>
            </div>

            <div class="game-grid">
                ${this.games.map((game) => {
                    const count: number = this.countMap.get(game.item_id) || 0;
                    return html`
                        <li key=${game.item_id}>
                            <img src="${game.thumbnail_url}" alt="${game.name}" />
                            <h2>${game.name}</h2>
                            <p>${this.truncateDescription(game.description, 2)}</p>
                            <button class="infoButton">More info</button>

                            <div class="price">
                                <p>€${game.price}</p>
                                ${count > 0
                                    ? html`
                                          <div class="counter">
                                              <button @click="${(): void => this.decrementItem(game)}">
                                                  -
                                              </button>
                                              <button class="countButton">Confirm ${count}</button>
                                              <button @click="${(): void => this.incrementItem(game)}">
                                                  +
                                              </button>
                                          </div>
                                      `
                                    : html`<button
                                          class="add-to-cart"
                                          @click="${(): void => this.addToCart(game)}"
                                      >
                                          Add to Cart
                                      </button>`}
                            </div>
                        </li>
                    `;
                })}
            </div>
        `;
    }
}
