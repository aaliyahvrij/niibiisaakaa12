import { LitElement, TemplateResult, css, html } from "lit";
import { customElement} from "lit/decorators.js";
import { removeOrderItemToCart } from "../services/OrderItemService";

@customElement("shopping-cart")
export class ShoppingCart extends LitElement {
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
            padding: 20px;
        }

        /* Additional CSS for the order overview */
        .order-overview {
            border: 1px solid #ccc;
            padding: 20px;
            background-color: #fff;
            border-radius: 8px;
            max-width: 600px;
            margin: 20px auto;
        }

        .order-overview h1 {
            font-size: 24px;
            margin-bottom: 20px;
            text-align: center;
        }

        .order-items {
            margin-bottom: 20px;
        }

        .order-items table {
            width: 100%;
            border-collapse: collapse;
        }

        .order-items table, .order-items th, .order-items td {
            border: 1px solid #ddd;
        }

        .order-items th, .order-items td {
            padding: 10px;
            text-align: left;
        }
        .remove-btn {
            background-color: red;
            color: white;
            border: none;
            padding: 5px 10px;
            cursor: pointer;
            border-radius: 4px;
        }

        .remove-btn:hover {
            background-color: darkred;
        }

        .order-summary {
            margin-top: 20px;
            text-align: right;
        }

        .order-summary p {
            margin: 5px 0;
        }

        .buttons {
            margin-top: 20px;
            display: flex;
            justify-content: space-between;
        }

        button {
            background-color: #003366;
            color: white;
            padding: 10px 20px;
            border: none;
            cursor: pointer;
            border-radius: 4px;
        }

        button:hover {
            background-color: #0055a6;
        }
    `;

    // Dummy items and prices for now, you can adjust this logic as needed
    private items = [
        { name: "Game [zelda: BOTW]", quantity: 1, price: 69.00 },
        { name: "Merch [cup]", quantity: 2, price: 42.00 }
    ];

    private shipmentCost = 0.00;
    private discount = 0.00;
    private vatPercentage = 21; // 21% VAT
    private get totalAmount():any {
        const subtotal:any = this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const vat:any = subtotal * (this.vatPercentage / 100);
        return subtotal + vat - this.discount;
    }

   // private removeorderitemtocart:any= new this.removeOrderItemToCart();

    public render(): TemplateResult {
        return html`
            <div class="order-overview">
                <h1>Order Overview</h1>

                <div class="order-items">
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Remove</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.items.map(item => html`
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.quantity}</td>
                                    <td>€${item.price.toFixed(2)}</td>
                                     <td>
                                        <button class="remove-btn" @click="${():any => this.removeItem(item.id)}">Remove</button>
                                    </td>
                                </tr>
                            `)}
                        </tbody>
                    </table>
                </div>

                <div class="order-summary">
                    <p>Shipment costs: €${this.shipmentCost.toFixed(2)}</p>
                    <p>Discount: €${this.discount.toFixed(2)}</p>
                    <p>VAT (${this.vatPercentage}%): €${(this.totalAmount * (this.vatPercentage / 100)).toFixed(2)}</p>
                    <p><strong>Total amount incl. VAT: €${this.totalAmount.toFixed(2)}</strong></p>
                </div>

                <div class="buttons">
                    <button @click="${this.addDiscount}">Add Discount</button>
                    <button @click="${this.continueShopping}">Continue Shopping</button>
                    <button @click="${this.nextStep}">Next Step</button>
                </div>
            </div>
        `;
    }

    private async removeItem(orderItemId: number, quantity: number): Promise<void> {
        const response:any = await removeOrderItemToCart(orderItemId, quantity); // Call the correct function

        if (response) {
            this.items = this.items.filter(item => item.id !== orderItemId); // Update the frontend to remove the item
            this.requestUpdate(); // Force re-render to reflect the removal
            console.log("Item removed from cart.");
        } else {
            console.error("Error removing item from cart.");
        }
    }

    // Placeholder event handlers
    private addDiscount():any {
        console.log("Adding discount...");
    }

    private continueShopping():any {
        console.log("Continuing shopping...");
    }

    private nextStep():any {
        console.log("Proceeding to next step...");
    }
}