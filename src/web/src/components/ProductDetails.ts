import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { OrderItemService } from "../services/OrderItemService";
import { OrderItem } from "@shared/types/OrderItem";

@customElement("product-detail")
export class ProductDetail extends LitElement {
    public static styles = css`
        .product-detail {
            padding: 20px;
        }

        .product-name {
            font-size: 24px;
            font-weight: bold;
        }

        .product-description {
            margin-top: 10px;
        }

        .product-price {
            margin-top: 10px;
            font-size: 20px;
            color: green;
        }
    `;

    @state()
    private _product: OrderItem[] | null = null;

    private _productService: OrderItemService = new OrderItemService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
        // Placeholder: Replace with actual logic to get the product ID from route or state
        const productId: string = "1"; 
        await this.loadProductDetails(productId);
    }

    private async loadProductDetails(productId: string): Promise<void> {
        // Fetch product details using the product service
        const result: OrderItem[] | undefined = await this._productService.getProductById(productId);

        if (result) {
            this._product = result;
        }
    }

    protected render(): TemplateResult {
        if (!this._product) {
            return html`<div>Laden... Even geduld alstublieft.</div>`;
        }

        return html`
            <div class="product-detail">
                <div class="product-name">${this._product[0].name}</div>
                <div class="product-description">${this._product[0].description}</div>
                <div class="product-price">€${this._product[0].price.toFixed(2)}</div>
            </div>
        `;
    }
}

