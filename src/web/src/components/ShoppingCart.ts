/**
 * ShoppingCart class extends LitElement to create a custom web component.
 * It demonstrates OOP by encapsulating state (e.g., cart items) and behavior (methods for navigation).
 */
import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { removeOrderItemFunction } from "../services/OrderItemService"; //abstraction\ abstractie
import { FetchOrderService } from "../services/OrderItemService"; //abstraction\ abstractie
import { CartItem } from "@shared/types"; //abstraction\ abstractie
import { Address } from "@shared/types";

@customElement("shopping-cart")
export class ShoppingCart extends LitElement { //inheritance overerving takes litelement
    @property({ type: Number }) private currentStep: number = 1; // Track the current step in the process/ encaspulation/ inkapseling
    @property({ type: Array }) private items: CartItem[] = []; // Ensuring that items are of type OrderItem
    @property({ type: Object }) private shippingInfo: Address = { id: 0, street: "", house_number: 0, country: "" };

    public static styles = css`
    .container {
        padding: 20px;
        max-width: 600px;
        margin: 0 auto;
        background-color: #fff;
        border-radius: 8px;
        border: 1px solid #ccc;
    }

    header, footer {
        background-color: #fbfbfa;
        padding: 10px;
    }

    footer {
        background-color: #ecae20;
        padding: 10px;
        text-align: center;
    }

    .order-overview h1, .step h1 {
        text-align: center;
        margin-bottom: 20px;
    }

    .order-items table {
        width: 100%;
        border-collapse: collapse;
    }

    .order-items th, .order-items td {
        border: 1px solid #ddd;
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

    .buttons {
        display: flex;
        justify-content: space-between;
        margin-top: 20px;
    }

    button {
        background-color: #003366;
        color: white;
        padding: 10px 20px;
        border: none;
        cursor: pointer;
        border-radius: 4px;
    }

    /* New Spacing for Forms */
    form {
        display: flex;
        flex-direction: column;
    }

    label {
        margin-top: 15px;
        font-size: 14px;
        font-weight: bold;
    }

    input, select {
        margin-top: 5px;
        padding: 10px;
        font-size: 14px;
        border: 1px solid #ccc;
        border-radius: 4px;
    }

    /* Add some space between the form sections */
    form > * + * {
        margin-top: 15px;
    }

    /* Add more space between major sections */
    .step {
        margin-bottom: 30px;
    
    }.step {
    padding: 20px;
}

.input-group {
    margin-bottom: 15px; /* Space between input fields */
}

input[type="text"] {
    width: 100%; /* Full width for the input fields */
    padding: 8px; /* Padding for better touch targets */
    border: 1px solid #ccc; /* Border for input fields */
    border-radius: 4px; /* Rounded corners */
}

label {
    display: block; /* Ensure labels are block elements */
    margin-bottom: 5px; /* Space between label and input */
}

select {
    width: 100%; /* Full width for the select dropdown */
    padding: 8px; /* Padding for better touch targets */
    margin-bottom: 15px; /* Space below the select */
}.step {
    padding: 20px; /* Add padding around the step */
    background-color: #f9f9f9; /* Light background for better contrast */
    border-radius: 8px; /* Rounded corners */
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); /* Subtle shadow for depth */
    margin: 20px auto; /* Center the step container */
    max-width: 600px; /* Limit the width of the step */
}

h1 {
    font-size: 24px; /* Larger font size for headings */
    margin-bottom: 15px; /* Space below the heading */
}

p {
    font-size: 16px; /* Increase font size for better readability */
    margin: 10px 0; /* Space between paragraphs */
}

.buttons {
    display: flex; /* Use flexbox for button alignment */
    justify-content: center; /* Center buttons horizontally */
    margin-top: 20px; /* Space above the buttons */
}

button {
    padding: 10px 20px; /* Add padding to buttons */
    margin: 0 10px; /* Space between buttons */
    background-color: #00438a; /* Primary button color */
    color: white; /* White text */
    border: none; /* Remove border */
    border-radius: 4px; /* Rounded corners for buttons */
    cursor: pointer; /* Pointer cursor on hover */
    transition: background-color 0.3s; /* Smooth transition for background color */
}

button:hover {
    background-color: #0056b3; /* Darker shade on hover */
}
`;
    // private items = [
    //    { id: 1, name: "Game [Zelda: BOTW]", quantity: 1, price: 60.00 },
    //  { id: 2, name: "Merch [Cup]", quantity: 2, price: 40.00 }
    //  ];

    private shipmentCost = 5.00;
    private discount = 0.00;
    private vatPercentage = 21;

    private get totalAmount(): number {
        const subtotal: number = Array.isArray(this.items)
            ? this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0)
            : 0;
        const vat: number = subtotal * (this.vatPercentage / 100);
        return subtotal + vat + this.shipmentCost - this.discount;
    }
    
    private get totalOrderPrice(): number {
        return this.items.reduce((acc, order) => acc + (order.price * order.quantity), 0);
    }

    private nextStep(): void {
        if (this.currentStep < 5) this.currentStep++;
    }

    private previousStep(): void {
        if (this.currentStep > 1) this.currentStep--;
    }

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
        try {
            await this.fetchCartItems();
            await this.fetchShippingInfo();
        
        } catch (error) {
            console.error("Error during initialization:", error);
        }
    }


    private async fetchShippingInfo(): Promise<void> {
        try {
            const shippingData: any = await this.fetchService.fetchShippingInfo();
            
            this.shippingInfo = {
                id: shippingData.id || 0,
                street: shippingData.Street || "",
                house_number: shippingData.HouseNumber || "",
                country: shippingData.Country || ""
            };
            
            // Check if the data contains the expected properties
            if (shippingData && shippingData.street && shippingData.house_number && shippingData.country) {
                this.shippingInfo = shippingData; 
                this.requestUpdate();
            } else {
                console.error("Invalid shipping data format:", shippingData);
                throw new Error("Invalid shipping data received.");
            }
    
        } catch (error) {
            console.error("Error fetching shipping address:", error);
        }
    }
    private fetchService: FetchOrderService = new FetchOrderService();

    private async fetchCartItems(): Promise<void> {
        try {
            const fetchedItems: any = await this.fetchService.fetchCartItems();
            this.items = Array.isArray(fetchedItems) ? fetchedItems : [];
            console.log("Fetched cart items:", this.items); 
            this.requestUpdate();
        } catch (error) {
            console.error("Error fetching cart items:", error);
        }
    }
    public render(): TemplateResult {
        return html`
            <div class="container">
                ${this.currentStep === 1 ? this.renderShoppingCart() : ""}
                ${this.currentStep === 2 ? this.renderShippingInfo() : ""}
                ${this.currentStep === 3 ? this.renderPaymentDetails() : ""}
                ${this.currentStep === 4 ? this.renderOrderHistory() : ""}
                ${this.currentStep === 5 ? this.renderEndOrder() : ""}
            </div>
        `;
    }
    private renderShoppingCart(): TemplateResult {
        return html`
            <div class="order-overview">
                <h1>Your Shopping Cart</h1>
                <p>Review the items in your cart before proceeding to checkout.</p>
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
                            ${Array.isArray(this.items) ? this.items.map(item => html`
                                <tr>
                                    <td>${item.name}</td>
                                    <td>
     <select @change="${(e: Event): void => this.handleQuantityChange(e, item.cart_id, item.cart_item_id)}">
                                            ${[1, 2, 3, 4, 5].map(qty => html`
                                                <option value="${qty}" ?selected="${qty === item.quantity}">${qty}</option>
                                            `)}
                                        </select>
                                    </td>
                                    <td>€${(item.price * item.quantity).toFixed(2)}</td>
                                    <td>
                                        <button @click="${(): any => this.removeItem(item.cart_item_id)}">Remove</button>
                                    </td>
                                </tr>
                            `) : html`<tr><td colspan="4">No items in your cart.</td></tr>`}
                        </tbody>
                    </table>
                </div>
                <div class="order-summary">
                    <p>Subtotal: €${this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}</p>
                    <p>Shipment costs: €${this.shipmentCost.toFixed(2)}</p>
                    <p>VAT (${this.vatPercentage}%): €${((this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0)) * (this.vatPercentage / 100)).toFixed(2)}</p>
                    <p><strong>Total amount incl. VAT: €${this.totalAmount.toFixed(2)}</strong></p>
                </div>
                <div class="buttons">
                    <button @click="${this.nextStep}">Proceed to Shipping</button>
                </div>
            </div>
        `;
    }

// Render the shipping information form
private renderShippingInfo(): TemplateResult {
    return html`
        <div class="step">
            <h1>Shipping Information</h1>
            <form>
                <label>Street</label>
                <input type="text" .value="${this.shippingInfo.street || ""}" />
                <label>House Number</label>
                <input type="text" .value="${this.shippingInfo.house_number ? this.shippingInfo.house_number.toString() : ""}" />
                <label>Country</label>
                <input type="text" .value="${this.shippingInfo.country || ""}" />
            </form>
            <div class="buttons">
                <button @click="${this.previousStep}">Previous Step</button>
                <button @click="${this.nextStep}">Next Step</button>
            </div>
        </div>
    `;
}

private renderPaymentDetails(): TemplateResult {
    return html`
        <div class="step">
            <h1>Payment Details</h1>
            <form>
                <label>Select Payment Method</label>
                <select @change="${this.handlePaymentMethodChange}">
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                    <option value="payLater">Pay Later</option>
                </select>
                
                <div id="payment-fields">
                    <div class="input-group">
                        <label>Name on Card</label>
                        <input type="text" />
                    </div>
                    <div class="input-group">
                        <label>Card Number</label>
                        <input type="text" />
                    </div>
                    <div class="input-group">
                        <label>Billing Address</label>
                        <input type="text" />
                    </div>
                </div>
            </form>
            <div class="buttons">
                <button @click="${this.previousStep}">Back to Shipping</button>
                <button @click="${this.nextStep}">Review Order</button>
            </div>
        </div>
    `;
}

private handlePaymentMethodChange(event: Event): void {
    const selectElement:any = event.target as HTMLSelectElement;
    const paymentFields:any = this.shadowRoot?.getElementById("payment-fields");

    if (selectElement.value === "payLater") {
        if (paymentFields) {
            paymentFields.style.display = "none"; // Hide payment fields
        }
    } else {
        if (paymentFields) {
            paymentFields.style.display = "block"; // Show payment fields
        }
    }
}
private renderOrderHistory(): TemplateResult {
    return html`
        <div class="step">
            <h1>Your Orders</h1>
            <div class="order-items">
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Array.isArray(this.items) && this.items.length > 0 ? this.items.map(order => html`
                            <tr>
                                <td>${order.name}</td>
                                <td>${order.quantity}</td>
                                <td>€${(order.price * order.quantity).toFixed(2)}</td>
                            </tr>
                        `) : html`<tr><td colspan="4">No past orders found.</td></tr>`}
                    </tbody>
                </table>
            </div>
            <div class="order-summary">
                <p>Subtotal: €${this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}</p>
                <p>Shipment costs: €${this.shipmentCost.toFixed(2)}</p>
                <p>VAT (${this.vatPercentage}%): €${((this.items.reduce((acc, item) => acc + (item.price * item.quantity), 0)) * (this.vatPercentage / 100)).toFixed(2)}</p>
                <p><strong>Total amount incl. VAT: €${this.totalAmount.toFixed(2)}</strong></p>
            </div>
            <div class="buttons">
                <button @click="${this.previousStep}">Back to Payment</button>
                <button @click="${this.handlePurchase}">Purchase</button> <!-- Purchase button -->
            </div>
        </div>
    `;
}






    private renderEndOrder(): TemplateResult {
        return html`
            <div class="step">
                <h1>Thank You for Your Purchase!</h1>
                <p>We will send you a confirmation of your order via email.</p>
                <div class="buttons">
                    <button>Continue Shopping</button>
                </div>
            </div>
        `;
    }  
    private async handlePurchase(): Promise<void> {
       try {
          await this.fetchService.handlePurchase(); // Assuming this always completes successfully
          this.currentStep = 5; // Go to the confirmation step
            this.requestUpdate(); // Request re-render
 } catch (error) {
            console.error("Error during purchase:", error);
        }
    }

    private handleQuantityChange(event: Event, cartId: number, itemId: number): void {
        const selectElement: HTMLSelectElement = event.target as HTMLSelectElement;
        const newQuantity: number = parseInt(selectElement.value, 10);
    
        // Check if itemId is defined and newQuantity is a valid number
        if (!itemId || isNaN(newQuantity) || newQuantity <= 0) {
            console.error("Invalid itemId or quantity", { itemId, newQuantity });
            return;
        }
    
        console.log("Changing quantity for item:", { itemId, newQuantity });
    
        // Update the local state
        this.items = this.items.map(item =>
            item.cart_item_id === itemId ? { ...item, quantity: newQuantity } : item
        );
    
        // Call updateCartItemQuantity with cartId, itemId, and newQuantity
        this.fetchService.updateCartItemQuantity(cartId, itemId, newQuantity)
            .then(() => {
                console.log("Item quantity updated successfully.");
            })
            .catch(error => {
                console.error("Error updating item quantity:", error);
            });
    
        this.requestUpdate();
    }

    private RemoveService: removeOrderItemFunction = new removeOrderItemFunction();

    private async removeItem(cartItemId: number): Promise<void> {
        console.log("Attempting to remove item with ID:", cartItemId); // Log the ID being removed
        const response: any = await this.RemoveService.removeOrderItemToCart(cartItemId); // Ensure the ID is passed correctly
    
            if (response) {
            console.log("Response from server:", response); // Log the server response
            this.items = this.items.filter(item => {
                console.log("Filtering item:", item.cart_item_id); // Log each item's ID
                return item.cart_item_id !== cartItemId; // Filter out the item to remove
            });
                this.requestUpdate();
            } else {
                console.error("Error removing item from cart.");
        }
    }
}
