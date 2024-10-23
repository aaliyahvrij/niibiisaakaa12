import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";

/**
 * Custom button element to go to detail page for specific product
 * @property Needs a productId to be able to load detail page with the correct data
 */
@customElement("detail-button")
export class DetailButton extends LitElement {
    public static styles = css`
        .detailButton {
            background-color: #303655; 
            color: white;
            border: none;
            border-radius: 50px; 
            padding: 5px 25px; 
            cursor: pointer;
            margin-bottom: 10px; 
        }

        .detailButton:hover {
            background-color: #505364;  
        }
    `;

    @property()
    private productId: number | null = null;

    private _changePage(): void {
        const event: Event = new CustomEvent("change-page", {
            detail: { page: "ProductDetail", productId: this.productId },
            bubbles: true,
            composed: true,
        });
        this.dispatchEvent(event);
    }

    protected render(): TemplateResult {
        return html`
            <button class="detailButton" @click="${this._changePage}">
                Details
            </button>
        `;
    }
}
