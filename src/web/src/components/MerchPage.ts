import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { MerchItem } from "../../../shared/types/MerchItem";
import { MerchItemService } from "../services/OrderItemService";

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

    @state()
    private _merchItems: MerchItem[] = [];

    private _merchItemService: MerchItemService = new MerchItemService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getMerchItems();
    }

    public render(): TemplateResult {
        console.log("Rendering MerchPage component");

        const merchItems: TemplateResult[] = this._merchItems.map((e) => this.renderMerchItem(e));
        console.log(merchItems);

        if (merchItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft.</div> `;
        }

        return html`
            <div class="merch-container">
                <h1>Merchandise</h1>
                <div>
                    <p>Merch will be here!</p>
                </div>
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

        this._merchItems = result;
    }

    /**
     * Renders a single order item
     *
     * @param merchItem Order item to render
     */
    private renderMerchItem(merchItem: MerchItem): TemplateResult {
        return html`
            <div class="merch-item">
                <h2>${merchItem.name}</h2>
                <p>${merchItem.description}</p>
            </div>
        `;
    }
}
