import { html, LitElement, TemplateResult } from "lit";
import { customElement } from "lit/decorators";


/***
 * This is the page that handles the front-end and basic functions for the homepage 
*/




@customElement ("webshop-homepage")
export class HomePage extends LitElement {

    public renderHomepage(): TemplateResult {
    
        return html`
            <h1>Welkom op de Luca Stars webshop!</h1>

        `;

}}