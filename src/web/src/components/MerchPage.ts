import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { MerchItem } from "../../../shared/types/MerchItem";
import { CartService, MerchItemService } from "../services/OrderItemService";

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
        }

        .merch-items {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
        }

        .merch-item {
            background-color: red;
            padding: 20px;
            margin: 10px;
            display: block;
            width: 250px;
            border-radius: 5px;
            text-align: center;
            color: white;
        }

        .merch-item h2 {
            font-size: 1.5em;
            margin-bottom: 10px;
        }

        .merch-item p {
            font-size: 1em;
            margin-bottom: 10px;
        }

        .merch-item button {
            width: 90%;
            padding: 10px;
            background-color: #ffffff;
            color: red;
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
    `;

    @state()
    private _merchItems: MerchItem[] = [];

    private countMap: Map<number, number> = new Map();

    private _merchItemService: MerchItemService = new MerchItemService();
    private cartService: CartService = new CartService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getMerchItems();
    }

    public render(): TemplateResult {
        console.log("Rendering MerchPage component");

        const merchItems: TemplateResult[] = this._merchItems.map((e) => this.renderMerchItem(e));
        // console.log(merchItems);

        if (merchItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft.</div> `;
        }

        return html`
            <h1>Merchandise</h1>
            <div>
                <p>Merch will be here!</p>
            </div>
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

    private renderMerchItem(merchItem: MerchItem): TemplateResult {
        const count: number = this.countMap.get(merchItem.item_id) || 0; // Access item_id here

        return html`
            <div class="merch-item">
                <h2>${merchItem.name}</h2>
                <p>${merchItem.description}</p>
                <p>Price: €${merchItem.price}</p>

                ${count > 0
                    ? html` <div class="counter">
                          <button @click="${(): void => this.decrementItem(merchItem)}">-</button>
                          <span>${count}</span>
                          <button @click="${(): void => this.incrementItem(merchItem)}">+</button>
                      </div>`
                    : html`<button @click="${(): void => this.addToCart(merchItem)}">Add to Cart</button>`}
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
        const currentCount: number = this.countMap.get(merchItem.item_id) || 0; // Access item_id here
        if (currentCount > 0) {
            this.countMap.set(merchItem.item_id, currentCount - 1); // Decrement the count
            this.cartService.adjustItemCount(merchItem.item_id, "decrement");
        }
        if (currentCount - 1 === 0) {
            this.countMap.delete(merchItem.item_id); // Remove item if amount is 0
        }
        this.requestUpdate(); // Trigger re-render
    }
}
