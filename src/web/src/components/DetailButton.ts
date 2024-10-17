import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";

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

        /* Voeg hier de hoofdpagina CSS toe als dat nodig is */
        @import "path/to/your/main.css"; /* Zorg ervoor dat je het juiste pad opgeeft */
    `;

    @state()

    @property({ type: String })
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
