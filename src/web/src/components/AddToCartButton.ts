import { LitElement, TemplateResult, css, html } from "lit";
import { customElement } from "lit/decorators.js";

/**
 * Custom button element to go to detail page for specific product
 * @property Needs a productId to be able to load detail page with the correct data
 */
@customElement("addtocart-button")
export class AddToCartButton extends LitElement {
    public static styles = css`
        .add-to-cart {
            background-color: navy;
            color: white;
            border: none;
            padding: 10px 20px;
            font-size: 1rem;
            cursor: pointer;
            border-radius: 18px;
        }

        .add-to-cart:hover {
            background-color: #003366; /* Darker navy on hover */
        }
    `;

    // ${
    //     count > 0
    //         ? html` <div class="counter">
    //               <button @click="${(): void => this.decrementItem(gameItem)}">-</button>
    //               <button
    //                   class="countButton"
    //                   @click="${(): void => this.confirmAddToCart(gameItem)}"
    //               >
    //                   Confirm ${count}
    //               </button>
    //               <button @click="${(): void => this.incrementItem(gameItem)}">+</button>
    //           </div>`
    //         : html`<button @click="${(): void => this.addToCart(gameItem)}">Add to Cart</button>`
    // }

    protected render(): TemplateResult {
        return html`
        <div>
            <button class="add-to-cart">
                Add to cart
            </button>
        </div>
        `;
    }
}
