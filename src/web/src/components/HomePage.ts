import { html, LitElement, TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";

/***
 * This is the page that handles the front-end and basic functions for the homepage 
*/


@customElement ("home-page")
export class HomePage extends LitElement {

    public testing(): any {
        console.log("connection to the digital homepage works at least");
    }


    public render(): TemplateResult {
    
        console.log("this works at least");
        return html`
            <h1>The home page works..... kinda</h1>

            <img src="/assets/img/logo.png" alt="Logo" />
        `;
    
} }