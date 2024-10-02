import { LitElement, TemplateResult, css, html} from "lit";
import { customElement, state, } from "lit/decorators.js";
import { GameItem } from "@shared/types/GameItem";
import { GameItemService } from "../services/GameItemService";


@customElement("game-page")
export class gamePage extends LitElement {
  @state() private games: GameItem[] = [];
  @state() private priceValue: number = 50;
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
      color:black;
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
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); /* Dynamische kolomgrootte */
  gap: 20px; 
  padding: 20px; 
}

.game-grid ul {
  list-style: none; 
  padding: 0; 
  margin: 0; 
  display: contents; 
}

.game-grid li {
  background-color: white; 
  border: 1px solid #ddd; 
  border-radius: 8px; 
  padding: 10px; 
  text-align: center; 
  transition: transform 0.3s; 
}

.game-grid li:hover {
  transform: scale(1.05); 
}

.game-grid img {
  width: 100%; 
  height: auto; 
  border-radius: 4px; 
}

.game-grid h2 {
  font-size: 1.2em; 
  margin: 10px 0;
}

.game-grid p {
  margin: 5px 0; 
}

`;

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

    <div class = "header">
    <div class="logo">
      < <img src="/assets/img/logo.png" alt="Logo"/>
    </div>
    <input type="text" placeholder="Search" class="search-bar">
    <nav>
          <a href="#">Games</a>
          <a href="#">Merchandise</a>
        </nav>
        <div class="cart-icon">🛒</div>
    </div>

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
      <!-- Render the games if they are there -->
        ${this.games.length > 0
          ? html`
              <ul>
                ${this.games.map(
                  (game) => html`
                    <li key=${game.item_id}>
                      <img src="${game.thumbnail_url}" alt="${game.name}" />
                      <h2>${game.name}</h2>
                      <p>${game.description}</p>
                      <p>Price: €${game.price}</p>
                    </li>
                  `
                )}
              </ul>
            `
          : html`<p>No games available at the moment.</p>`}
      </div>
    `;

}

}


