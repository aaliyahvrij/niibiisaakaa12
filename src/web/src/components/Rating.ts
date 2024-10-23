import { LitElement, TemplateResult, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("rating-element")
export class Rating extends LitElement {
    protected render(): TemplateResult {
        return html`
            <h1>test</h1>
        `;
    }
}
