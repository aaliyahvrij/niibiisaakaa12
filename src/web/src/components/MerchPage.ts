import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { MerchItem } from "../../../shared/types/MerchItem";
import { addItemToCart, CartService, MerchItemService } from "../services/OrderItemService";
import { UserService } from "../services/UserService";
//import { OrderItem } from "@shared/types";

@customElement("merch-page")
export class MerchPage extends LitElement {
    public static styles = css`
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

        .merch-container {
            display: flex;
        }

        .merch-items {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            justify-content: center;
        }

        .merch-item {
            background-color: lightgrey;
            padding: 20px;
            margin: 10px;
            width: 250px;
            border-radius: 5px;
            text-align: center;
            color: white;
            align-items: stretch;
        }

        .merch-item h2 {
            font-size: 1.5em;
            margin-bottom: 10px;
            color: #1e1e1e;
        }

        .merch-item p {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
            height: auto;
            max-height: calc(1.2em * 3);
            color: #1e1e1e;
        }

        .merch-item button {
            margin: 20px 10px 30px;
            width: 90%;
            padding: 10px;
            background-color: #303655;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }

        .merch-item p:last-of-type {
            font-size: 1.2em;
            font-weight: bold;
            margin-top: 15px;
        }

        .counter {
            display: flex;
            align-items: center;
            width: 50%;
        }

        .countButton {
            display: flex;
            align-content: start;
        }

        .price {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            justify-content: flex-start;
            align-items: baseline;
            color: #1e1e1e;
        }

        .price button {
            width: 50%;
            background-color: #ecae20;
            text-align: center;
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
