import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { MerchItem } from "@shared/types/MerchItem";
import { addItemToCart, CartService, MerchItemService } from "../services/OrderItemService";
import { UserService } from "../services/UserService";
//import { OrderItem } from "@shared/types";

@customElement("merch-page")
export class MerchPage extends LitElement {
    public static styles = css`
        /* General Page Layout */
        header {
            background-color: #fbfbfa;
            padding: 10px;
        }

        main {
            padding: 10px;
        }

        footer {
            background-color: #ecae20;
            padding: 10px;
            text-align: center;
        }

        nav {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        nav .logo img {
            width: auto;
            height: 100px;
            cursor: pointer;
        }

        /* Grid Layout for Merch Items */
        .merch-items {
            display: grid;
            grid-template-columns: repeat(4, 1fr); /* 4 columns per row */
            gap: 20px;
            padding: 20px;
        }

        /* Individual Merch Item Styling */
        .merch-item {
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
        }

        .merch-item:hover {
            transform: translateY(-5px);
        }

        .merch-item img {
            width: 150px;
            height: 150px;
            object-fit: cover;
            border-radius: 8px;
            margin-bottom: 10px;
        }

        .merch-item h2 {
            font-size: 18px;
            color: #333;
            margin: 10px 0 5px;
            text-align: center;
        }

        .merch-item p {
            font-size: 14px;
            color: #666;
            text-align: center;
        }

        .merch-item .product-price {
            font-size: 16px;
            font-weight: bold;
            color: #2a377b;
            margin-top: 10px;
        }

        /* Button styling for adding to cart */
        .merch-item button {
            padding: 10px 15px;
            background-color: #2a377b;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 10px;
            transition: background-color 0.3s;
        }

        .merch-item button:hover {
            background-color: #1f2c5d;
        }

        /* Responsive Grid Adjustments */
        @media (max-width: 1024px) {
            .merch-items {
                grid-template-columns: repeat(2, 1fr); /* 2 columns on medium screens */
            }
        }

        @media (max-width: 600px) {
            .merch-items {
                grid-template-columns: repeat(1, 1fr); /* 1 column on small screens */
            }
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
    `;

    @state()
    private _merchItems: MerchItem[] = [];

    @state()
    private _isLoggedIn: boolean = false;

    @state()
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    private _isLoading: boolean = true;

    @state()
    private _searchQuery: string = "";

    @state()
    private _priceValue: number = 100;

    private _countMap: Map<number, number> = new Map();

    private _merchItemService: MerchItemService = new MerchItemService();
    private _cartService: CartService = new CartService();
    public _userService: UserService = new UserService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getWelcome();
        await this.getMerchItems("all");
    }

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

    public render(): TemplateResult {
        console.log("Rendering MerchPage component");

        const merchItems: TemplateResult[] = this._merchItems.map((e) => this.renderMerchItem(e));

        console.log(merchItems);

        if (merchItems.length === 0) {
            return html`<div class="filterSection">
                    <span>Filter:</span>
                    <!-- Category dropdown -->
                    <label for="category">category</label>
                    <select id="category" name="category" @change="${this.handleCategoryChange}">
                        <option value="all">All Categories</option>
                        <option value="hoodie">Hoodie</option>
                        <option value="t-shirt">T-Shirt</option>
                        <option value="mug">Mug</option>
                        <option value="other">Other</option>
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
                            value="${this._priceValue}"
                            @input="${this.handlePriceChange}"
                        />
                        <span class="price-value">€${this._priceValue}</span>
                    </div>
                </div>
                <div class="merch-container">
                    <div class="merch-items">No items found!</div>
                </div>`;
        }

        return html`
            <div class="filterSection">
                <span>Filter:</span>
                <!-- Category dropdown -->
                <label for="category">category</label>
                <select id="category" name="category" @change="${this.handleCategoryChange}">
                    <option value="all">All Categories</option>
                    <option value="hoodie">Hoodie</option>
                    <option value="t-shirt">T-Shirt</option>
                    <option value="mug">Mug</option>
                    <option value="other">Other</option>
                </select>

                <!-- Rating dropdown met sterren -->
                <label for="rating">Rating</label>
                <select id="rating" name="rating">
                    <option value="0">☆☆☆☆☆</option>
                    <option value="1">★☆☆☆☆</option>
                    <option value="2">★★☆☆☆</option>
                    <option value="3">★★★☆☆</option>
                    <option value="4">★★★★☆</option>
                    <option value="5">★★★★★</option>
                </select>

                <div class="price-slider">
                    <label for="price">Price:</label>
                    <input
                        type="range"
                        id="price"
                        name="price"
                        min="0"
                        max="100"
                        value="${this._priceValue}"
                        @input="${this.handlePriceChange}"
                    />
                    <span class="price-value">€${this._priceValue}</span>
                </div>
            </div>
            <div class="merch-container">
                <div class="merch-items">${merchItems}</div>
            </div>
        `;
    }

    /**
     * Get all available merch items
     */
    private async getMerchItems(category: string): Promise<void> {
        try {
            const merch: MerchItem[] = await this._merchItemService.getMerchByCategoryAndPrice(
                category,
                this._priceValue
            );
            this._merchItems = merch; // Zet de opgehaalde games
        } catch (error) {
            console.error("Error fetching games:", error);
            this._merchItems = [];
        }
    }

    private handlePriceChange(event: Event): void {
        const target: HTMLInputElement = event.target as HTMLInputElement;
        this._priceValue = parseInt(target.value, 10);
        const selectedCategory: string = (this.shadowRoot?.getElementById("category") as HTMLSelectElement)
            .value;
        console.log(`Selected max price: ${this._priceValue}`);
        void this.getMerchItems(selectedCategory); // Call the function to filter the items
    }

    public handleSearchInputMerch(event: Event, category: string): void {
        const target: HTMLInputElement = event.target as HTMLInputElement;
        this._searchQuery = target.value.toLowerCase();
        console.log("search", this._searchQuery); // Debugging

        this.searchMerch(category);

        if (this._searchQuery === "") {
            this.requestUpdate();
        }
    }

    public searchMerch(category: string): void {
        console.log("searhing merch...", this._searchQuery); // Debugging
        if (this._searchQuery === "") {
            void this.getMerchItems(category);
        } else {
            this._merchItems = this._merchItems.filter((merch) =>
                merch.name.toLowerCase().includes(this._searchQuery)
            );
            console.log("found merch", this._merchItems); // Debugging
        }
    }

    // This function runs when the user picks a genre from the dropdown.
    private handleCategoryChange(event: Event): void {
        const target: HTMLSelectElement = event.target as HTMLSelectElement;
        const selectedCategory: string = target.value;
        console.log(`Selected category: ${selectedCategory}`);
        void this.getMerchItems(selectedCategory); // Call the function to get the games
    }

    private renderMerchItem(merchItem: MerchItem): TemplateResult {
        const count: number = this._countMap.get(merchItem.item_id) || 0; // Access item_id here

        if (this._isLoggedIn) {
            return html`
                 <div class="merch-item">
                <h2>${merchItem.name}</h2>
                <p>${merchItem.description}</p>
                <detail-button .productId="${merchItem.item_id}"></detail-button>

                <div class="price"
                <p>€ ${merchItem.price}</p>

                ${
                    count > 0
                        ? html` <div class="counter">
                              <button @click="${(): void => this.decrementItem(merchItem)}">-</button>
                              <button
                                  class="countButton"
                                  @click="${(): void => this.confirmAddToCart(merchItem)}"
                              >
                                  Confirm ${count}
                              </button>
                              <button @click="${(): void => this.incrementItem(merchItem)}">+</button>
                          </div>`
                        : html`<button @click="${(): void => this.addToCart(merchItem)}">Add to Cart</button>`
                }
                    </div>
            </div>

            `;
        }

        return html`

            <div class="merch-item">
                <h2>${merchItem.name}</h2>
                <p>${merchItem.description}</p>
                <button class="infoButton">More info</button>

                <div class="price"
                <p>€ ${merchItem.price}</p>                
                    </div>
            </div>
        `;
    }

    private addToCart(merchItem: MerchItem): void {
        this._countMap.set(merchItem.item_id, 1); // Set count for this item to 1
        this._cartService.adjustItemCount(merchItem.item_id, "increment");
        this.requestUpdate(); // Trigger re-render
    }

    private incrementItem(merchItem: MerchItem): void {
        const currentCount: number = this._countMap.get(merchItem.item_id) || 0; // Access item_id here
        this._countMap.set(merchItem.item_id, currentCount + 1); // Increment the count for this item
        this._cartService.adjustItemCount(merchItem.item_id, "increment");
        this.requestUpdate(); // Trigger re-render
    }

    private decrementItem(merchItem: MerchItem): void {
        const currentCount: number = this._countMap.get(merchItem.item_id) || 0;
        if (currentCount > 0) {
            this._countMap.set(merchItem.item_id, currentCount - 1); // Decrement the count
            this._cartService.adjustItemCount(merchItem.item_id, "decrement");
        }
        if (currentCount - 1 === 0) {
            this._countMap.delete(merchItem.item_id); // Remove item if amount is 0
        }
        this.requestUpdate(); // Trigger re-render
    }

    private addOrderItemToCart(orderItemId: number, amount: number): void {
        this._cartService.adjustItemCount(orderItemId, "increment"); // Ensure the local cart state is updated

        // Call the service to add the item to the backend cart
        addItemToCart(orderItemId, amount)
            .then((response) => {
                if (response) {
                    this._countMap.set(orderItemId, 0); // Reset the count in the local map after confirmation
                    this.requestUpdate(); // Trigger re-render if needed
                    console.log("Item successfully added to the cart");
                }
            })
            .catch((error) => {
                console.error("Failed to add item to the cart:", error);
            });
    }

    // Confirm the item in the cart and send the API request
    private confirmAddToCart(merchItem: MerchItem): void {
        const count: number = this._countMap.get(merchItem.item_id) || 0;
        if (count > 0) {
            // Only proceed if there are items to add
            this.addOrderItemToCart(merchItem.item_id, count);
        }
    }
}

