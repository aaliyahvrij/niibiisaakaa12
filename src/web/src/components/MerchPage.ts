import { LitElement, TemplateResult, css, html } from "lit";
import { customElement } from "lit/decorators.js";
import { OrderItem } from "c:/Users/aaliy/niibiisaakaa12/src/shared/types/";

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
            padding: 20px;
        }
    `;

    private _orderItems: OrderItem[];

    public render(): TemplateResult {
        console.log("Rendering MerchPage component");

        return html`
            <div class="merch-container">
                <h1>Merchandise</h1>
                <div>
                    <p>Merch will be here!</p>
                </div>
            </div>
        `;
    }

    // private async getOrderItems(): Promise<void> {
    //     const result: OrderItem[] | undefined = await ();

    //     if (!result) {
    //         return;
    //     }

    //     this._orderItems = result.filter((item) => item.type !== "merch");
    // }
}
