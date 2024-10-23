import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { OrderItemService } from "../services/OrderItemService";
import { OrderItem } from "@shared/types/OrderItem";

@customElement("product-detail")
export class ProductDetail extends LitElement {
    public static styles = css`
        :host {
            display: block; /* Zorg ervoor dat deze component een blok-element is */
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

        /* Voeg hier de hoofdpagina CSS toe als dat nodig is */
        @import "path/to/your/main.css"; /* Zorg ervoor dat je het juiste pad opgeeft */
    `;

    @state()
    private _product: OrderItem[] | null = null;

    private _productService: OrderItemService = new OrderItemService();

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
    
        const url: URL = new URL(window.location.href);
        const productId: string | null = url.searchParams.get("id");
    
        if (productId) {
            console.log("Product ID found:", productId); 
            await this.loadProductDetails(productId); 
        } else {
            console.error("Geen product ID gevonden");
        }
    }
    
    private async loadProductDetails(productId: string): Promise<void> {
        const result: OrderItem[] | undefined = await this._productService.getProductById(productId);
    
        if (result) {
            console.log("Fetched item details:", result);
            this._product = result.map(item => ({
                ...item,
                price: typeof item.price === "string" ? parseFloat(item.price) : item.price || 0,
            }));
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
                <div class="product-price">
                    €${!isNaN(Number(this._product[0].price)) ? Number(this._product[0].price).toFixed(2) : "Prijs onbekend"}
                </div>
            </div>
        `;
    }
}

