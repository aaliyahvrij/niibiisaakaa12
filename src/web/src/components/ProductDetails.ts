import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { OrderItemService } from "../services/OrderItemService";
import { OrderItem } from "@shared/types/OrderItem";

/**
 * Custom element for displaying product details on a seperate page
 * @property Needs productId to be able to load data
 */
@customElement("product-details")
export class ProductDetail extends LitElement {
    public static styles = css`
        .product-details-container {
            display: flex;
            flex-direction: column;
            gap: 20px;
            padding: 20px;
            background-color: #fbfbfa;
        }

        /* Title styling */
        .product-title {
            font-size: 2.5rem;
            font-weight: bold;
            text-align: left;
        }

        /* Banner section */
        .product-banner {
            position: relative;
            background: linear-gradient(135deg, #d0d0d0, #f0f0f0);
            display: flex;
            justify-content: center;
            align-items: center;
            height: 300px;
            width: 100vw;
            margin-left: calc(-50vw + 50%);
            overflow: hidden;
        }

        /* Thumbnail in the banner */
        .product-thumbnail {
            max-height: 100%;
            object-fit: contain;
        }

        /* Price and Add to Cart button container */
        .price-cart {
            position: absolute;
            bottom: 10px;
            right: 30px;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
        }

        /* Price styling */
        .product-price {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 10px;
        }

        /* Add to Cart button */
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

        /* Product Meta Section */
        .product-meta {
            display: flex;
            gap: 20px; /* Space between the sections */
            margin-top: 20px;
            justify-content: space-between;
        }

        /* Product Details Section (50% width) */
        .product-details {
            flex: 0 0 50%; /* Fixed 50% width */
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 8px;
        }

        .product-details h2 {
            margin-bottom: 10px;
            font-size: 1.5rem;
            color: #001f3f; /* Navy blue for the label/title */
        }

        .product-details p {
            line-height: 1.6;
            color: #333;
        }

        /* Product Metadata Section (33% width) */
        .product-metadata {
            flex: 0 0 33%; /* Fixed 33% width */
            background-color: #f0f0f0;
            padding: 20px;
            border-radius: 8px;
        }

        .product-metadata h2 {
            margin-bottom: 10px;
            font-size: 1.5rem;
            color: #001f3f; /* Navy blue for the label/title */
        }

        .product-metadata ul {
            list-style-type: none;
            padding: 0;
        }

        .product-metadata li {
            line-height: 1.6;
            color: #333;
        }
        
        .top-row {
            display: flex;
            justify-content: space-between;
        }
    `;

    @state()
    private _product: OrderItem | null = null;

    @state()
    private _gameGenres: string[] = [];

    private _orderItemService: OrderItemService = new OrderItemService();

    @property({ type: String })
    private productId: string | null = null;

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
        await this.getItemById();
        await this.getGameGenre();
    }

    private async getItemById(): Promise<void> {
        if (!this.productId) return;

        const result: OrderItem[] | undefined = await this._orderItemService.getProductById(this.productId);
        
        if (!result) {
            return;
        }

        this._product = result[0];
    }  

    private async getGameGenre(): Promise<void> {
        if (!this.productId) return;

        const result: string[] | undefined = await this._orderItemService.getGameGenre(this.productId);
        
        if (!result) {
            return;
        }
        console.log(result);
        this._gameGenres = result;
    }  

    protected render(): TemplateResult {
        if (!this._product) {
            return html`<div>Product niet gevonden</div>`;
        }
    
    
        return html`
            <div class="product-details-container">
                <div class="top-row">
                    <h1 class="product-title">${this._product.name}</h1>
                    <rating-element .productId=${this.productId}></rating-element>
                </div>
                <div class="product-banner">
                    <img
                        class="product-thumbnail"
                        src="${this._product.thumbnail_url}"
                        alt="Product Thumbnail"
                    />
                    <div class="price-cart">
                        <p class="product-price">€${this._product.price}</p>
                        <addtocart-button></addtocart-button>
                    </div>
                </div>
    
                <div class="product-meta">
                    <div class="product-details">
                        <h2>Omschrijving</h2>
                        <p>${this._product.description}</p>
                    </div>
                    <div class="product-metadata">
                        <h2>Informatie</h2>
                        <ul>
                            <li>Release Date: 26 September 2024</li>
                            <li>Genre: Horror</li>
                            <li>Platform: PC</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }
}
