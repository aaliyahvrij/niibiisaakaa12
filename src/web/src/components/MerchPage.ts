import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { MerchItem } from "../../../shared/types/MerchItem";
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
    private searchQuery: string = "";

    private countMap: Map<number, number> = new Map();

    private _merchItemService: MerchItemService = new MerchItemService();
    private cartService: CartService = new CartService();
    public _userService: UserService = new UserService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getWelcome();
        await this.getMerchItems();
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
        // console.log(merchItems);

        if (merchItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft.</div> `;
        }

        return html`
            <div class="merch-container">
                <div class="merch-items">${merchItems}</div>
            </div>
        `;
    }

    /**
     * Get all available merch items
     */
    private async getMerchItems(): Promise<void> {
        const result: MerchItem[] | undefined = await this._merchItemService.getAllMerch();

        if (!result) {
            return;
        }

        console.log("Retrieved Merch Items:", result); // Log the retrieved items
        this._merchItems = result;
    }

    public handleSearchInputMerch(event: Event): void {
        const target: HTMLInputElement = event.target as HTMLInputElement;
        this.searchQuery = target.value.toLowerCase(); // Store the search query in lowercase
        this.searchMerch(); // Call the function to search Merch
    }

    // This function searches for games based on any part of the name
    public searchMerch(): void {
        if (this.searchQuery === "") {
            // If the search query is empty, fetch all games and hide the "No games found" message
            void this.getMerchItems();
        } else {
            // Filter the games based on the search query
            this._merchItems = this._merchItems.filter((merch) =>
                merch.name.toLowerCase().includes(this.searchQuery)
            );
        }
    }

    private renderMerchItem(merchItem: MerchItem): TemplateResult {
        const count: number = this.countMap.get(merchItem.item_id) || 0; // Access item_id here

        if (this._isLoggedIn) {
            return html`
                 <div class="merch-item">
                <h2>${merchItem.name}</h2>
                <p>${merchItem.description}</p>
                <button class="infoButton">More info</button>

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
        this.countMap.set(merchItem.item_id, 1); // Set count for this item to 1
        this.cartService.adjustItemCount(merchItem.item_id, "increment");
        this.requestUpdate(); // Trigger re-render
    }

    private incrementItem(merchItem: MerchItem): void {
        const currentCount: number = this.countMap.get(merchItem.item_id) || 0; // Access item_id here
        this.countMap.set(merchItem.item_id, currentCount + 1); // Increment the count for this item
        this.cartService.adjustItemCount(merchItem.item_id, "increment");
        this.requestUpdate(); // Trigger re-render
    }

    private decrementItem(merchItem: MerchItem): void {
        const currentCount: number = this.countMap.get(merchItem.item_id) || 0;
        if (currentCount > 0) {
            this.countMap.set(merchItem.item_id, currentCount - 1); // Decrement the count
            this.cartService.adjustItemCount(merchItem.item_id, "decrement");
        }
        if (currentCount - 1 === 0) {
            this.countMap.delete(merchItem.item_id); // Remove item if amount is 0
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
    private confirmAddToCart(merchItem: MerchItem): void {
        const count: number = this.countMap.get(merchItem.item_id) || 0; // Get the current count
        if (count > 0) {
            // Only proceed if there are items to add
            this.addOrderItemToCart(merchItem.item_id, count);
        }
    }
}
