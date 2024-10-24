import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { GameItem } from "@shared/types/GameItem";
import { GameItemService } from "../services/GameItemService";
import { addItemToCart, CartService } from "../services/OrderItemService";
import { UserService } from "../services/UserService";


@customElement("game-page")
export class gamePage extends LitElement {
  @state()
  private _isLoggedIn: boolean = false;

  @state() 
  private _gameItems: GameItem[] = [];

  @state()
  private searchQuery: string = "";

  @state()
  private _priceValue: number = 100;

  @state()
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    private _isLoading: boolean = true;



  @state() 
  private countMap: Map<number, number> = new Map();

 private _selectedGenre: string = "all"; // Default genre value
 private cartService: CartService = new CartService();
 private gameItemService: GameItemService = new GameItemService();
 public _userService: UserService = new UserService();
 
public static styles = css`
/* Header styling */
.header {
  background-color: #fbfbfa;
  padding: 10px;
}

main {
   padding: 10px;
}

/* Responsive Grid Adjustments */
@media (max-width: 1024px) {
.game-items {
  grid-template-columns: repeat(2, 1fr); /* 2 columns on medium screens */
}
}


 @media (max-width: 600px) {
 .game-items {
  grid-template-columns: repeat(1, 1fr); /* 1 column on small screens */
}
}

        /* Navigation styling */
        nav a {
            margin: 0 15px;
            text-decoration: none;
            color: #303655;
            font-weight: bold;
        }

nav {
 display: flex;
align-items: center;
 gap: 10px;
}



/* Filter section styling */
/* .filterSection {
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

Filter button styling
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
} */

/* .price-slider {
  display: flex;
  align-items: center;
}

        .price-slider input[type="range"] {
            margin: 0 10px;
        }

.price-value {
  margin-left: 10px;
  font-weight: bold;
} */

 /* Grid Layout for game Items */
 .game-items {
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* 4 columns per row */
  gap: 20px;
  padding: 20px;
}

/* Individual game Item Styling */
.game-item {
  display: flex;
  flex-direction: column;
  background-color: #f9f9f9;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  width: 100%;
  max-width: 250px;
  text-align: center;
  height: 100%; /* Ensure all items have the same height */
  justify-content: space-between; /* Space out items */
}

.game-item:hover {
  transform: translateY(-5px);
}

.game-item img {
  width: 150px;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
  margin: 0 auto 10px auto; /* Center the image */
}

.game-item h2 {
  font-size: 18px;
  color: #333;
  margin: 10px 0 5px;
  text-align: center;
}

.game-item p {
  font-size: 14px;
  color: #666;
  text-align: left;
  margin-bottom: auto; /* Allow the description to take up remaining space */
  max-height: 50px; /* Limit height for long descriptions */
  overflow: hidden; /* Hide overflowing text */
  text-overflow: ellipsis; /* Show ... for long descriptions */
}

.game-item .product-price {
  font-size: 16px;
  font-weight: bold;
  color: #303655;
  margin-top: 10px;
}

.game-item button {
  padding: 10px 15px;
  background-color: #303655;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 10px;
  transition: background-color 0.3s;
}

.game-item button:hover {
  background-color: #2a2f52;
}
  /* Body and Main Styling */
html,
 body {
 height: 100%; /* Ensure html and body take up full viewport height */
}

* {
 padding: 0;
 box-sizing: border-box;
}

body {
 display: flex;
 flex-direction: column;
 min-height: 100vh;
}

main {
 flex: 1;
 padding: 20px;
 min-height: calc(100vh - 100px); /* Account for header and footer */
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
 flex-direction: row;
 flex-wrap: wrap;
 justify-content: space-evenly;
 align-items: baseline;
 color: #1e1e1e;
}

.price button {
 width: 50%;
 background-color: #ecae20;
}

.price button:hover {
 background-color: #c2901f;
}

.counter {
 display: flex;
 align-items: center;
 width: 50%;
}

.countButton {
 display: flex;
 align-content: start;
 justify-content: center;
}

`;

private async getWelcome(): Promise<void> {
  this._isLoading = true; // Begin de loading state

  try {
      const result: any = await this._userService.getWelcome();
      if (result) {
          this._isLoggedIn = true;
      } else {
          this._isLoggedIn = false;
      }
  } catch (error) {
      console.error("Error fetching welcome data:", error);
      this._isLoggedIn = false;
  }

  this._isLoading = false; // Stop de loading state
}

private addToCart(gameItem: GameItem): void {
  this.countMap.set(gameItem.item_id, 1); // Set count for this item to 1
  this.cartService.adjustItemCount(gameItem.item_id, "increment");
  this.requestUpdate(); // Trigger re-render
}

private incrementItem(gameItem: GameItem): void {
  const currentCount: number = this.countMap.get(gameItem.item_id) || 0; // Access item_id here
  this.countMap.set(gameItem.item_id, currentCount + 1); // Increment the count for this item
  this.cartService.adjustItemCount(gameItem.item_id, "increment");
  this.requestUpdate(); // Trigger re-render
}

private decrementItem(gameItem: GameItem): void {
  const currentCount: number = this.countMap.get(gameItem.item_id) || 0;
  if (currentCount > 0) {
      this.countMap.set(gameItem.item_id, currentCount - 1); // Decrement the count
      this.cartService.adjustItemCount(gameItem.item_id, "decrement");
  }
  if (currentCount - 1 === 0) {
      this.countMap.delete(gameItem.item_id); // Remove item if amount is 0
  }
  this.requestUpdate(); // Trigger re-render
}

private addOrderItemToCart(orderItemId: number, amount: number): void {
  this.cartService.adjustItemCount(orderItemId, "increment"); // Ensure the local cart state is updated

  // Call the service to add the item to the backend cart
  addItemToCart(orderItemId, amount)
      .then((response) => {
          if (response) {
              this.countMap.set(orderItemId, 0); // Reset the count in the local map after confirmation
              this.requestUpdate(); // Trigger re-render if needed
              console.log("Item successfully added to the cart");
          }
      })
      .catch((error) => {
          console.error("Failed to add item to the cart:", error);
      });
}

// Confirm the item in the cart and send the API request
private confirmAddToCart(gameItem: GameItem): void {
  const count: number = this.countMap.get(gameItem.item_id) || 0;
  if (count > 0) {
      // Only proceed if there are items to add
      this.addOrderItemToCart(gameItem.item_id, count);
  }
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
public handleGenreChange(event: Event): void {
  const target: HTMLSelectElement = event.target as HTMLSelectElement;
  this._selectedGenre = target.value; // Update the selected genre
  console.log(`Selected genre: ${this._selectedGenre}`);
  void this.fetchGames(this._selectedGenre, this._priceValue); // Fetch games based on both selected genre and price
}

// It fetches all games or a default genre when the component loads
public async connectedCallback(): Promise<void> {
  super.connectedCallback();
  await this.getWelcome();
  await this.fetchGames("all", this._priceValue); // Get all games or a default genre and price
  
}


// This function gets games based on the selected genre and price from the service.
private async fetchGames(genre: string, priceValue: number): Promise<void> {
  try {
      const games: GameItem[] = await this.gameItemService.getGamesByGenreAndPrice(genre, priceValue);
      this._gameItems = games; // Set the fetched games
  } catch (error) {
      console.error("Error fetching games:", error);
      this._gameItems = [];
  }
}



// Update handlePriceChange to include both price and genre
public handlePriceChange(event: Event): void {
  const target: HTMLInputElement = event.target as HTMLInputElement;
  this._priceValue = parseInt(target.value, 10);  // Update the selected price
  console.log(`Selected price: ${this._priceValue}`);
  void this.fetchGames(this._selectedGenre, this._priceValue); // Fetch games based on both price and genre
}



// Capture user input and update the search query
public handleSearchInput(event: Event): void {
  const target: HTMLInputElement = event.target as HTMLInputElement;
  this.searchQuery = target.value.toLowerCase(); // Store the search query in lowercase
  this.searchGames(); // Call the function to search games
}

// This function searches for games based on any part of the name
private searchGames(): void {
  if (this.searchQuery === "") {
    // If the search query is empty, fetch all games and hide the "No games found" message
    void this.fetchGames("all", this._priceValue);
  } else {
    // Filter the games based on the search query
    this._gameItems = this._gameItems.filter(game =>
      game.name.toLowerCase().includes(this.searchQuery)
    );
  }
}



public renderGameItem(gameItem: GameItem): TemplateResult {
  const count: number = this.countMap.get(gameItem.item_id) || 0;

  if (this._isLoggedIn) {

    return html`
    
         <div class="game-item">
         <img src= "${gameItem.thumbnail_url}" alt="${gameItem.name}" />
        <h2>${gameItem.name}</h2>
        <p>${gameItem.description}</p>
        <button class="infoButton">More info</button>

        <div class="price"
        <p>€ ${gameItem.price}</p>

        ${
            count > 0
                ? html` <div class="counter">
                      <button @click="${(): void => this.decrementItem(gameItem)}">-</button>
                      <button
                          class="countButton"
                          @click="${(): void => this.confirmAddToCart(gameItem)}"
                      >
                          Confirm ${count}
                      </button>
                      <button @click="${(): void => this.incrementItem(gameItem)}">+</button>
                  </div>`
                : html`<button @click="${(): void => this.addToCart(gameItem)}">Add to Cart</button>`
        }
            </div>
    </div>

    `;
}

  return html`
    <div class="game-item">
    <img src= "${gameItem.thumbnail_url}" alt="${gameItem.name}" />
      <h2>${gameItem.name}</h2>
      <p>${this.truncateDescription(gameItem.description, 2)}</p>
      <button class="infoButton">More info</button>

      <div class="price">
      <p>€${gameItem.price}</p>
      </div>
    </div>
    



  `;
}

public render(): TemplateResult {
  console.log("Rendering Gamepage component");

  const gameItems: TemplateResult[] = this._gameItems.map((e) => this.renderGameItem(e));

  if (gameItems.length === 0) {
      return html`<div class="order-items">No  games Found</div> `;
  }

  return html`
      
          <div class="game-items">${gameItems}</div>
      </div>
  `;
}

}
