import { LitElement, TemplateResult, css, html } from "lit";
import { customElement, state, property } from "lit/decorators.js";
import { OrderItemService } from "../services/OrderItemService";
import { RatingResponse } from "@shared/types/Rating";

@customElement("rating-element")
export class Rating extends LitElement {
    @state()
    private _rating: number = 1;

    @state()
    private _userId: number = 18;

    @state()
    private _review: string = "test";

    private _orderItemService: OrderItemService = new OrderItemService();

    @property()
    private productId: number | null = null;

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();
        await this.getRating();
    }

    public static styles = css`
        .star-rating {
            display: flex;
            direction: row;
        }

        .star {
            font-size: 2rem;
            color: #ccc;
            cursor: pointer;
            transition: color 0.2s;
        }

        .star:hover {
            color: gold;
        }

        .highlighted {
            color: gold;    
        }
    `;

    private async getRating(): Promise<void> {
        if (!this.productId) return;
        
        const result: RatingResponse[] | undefined = await this._orderItemService.getRating(this.productId);

        if (result !== undefined) {
            this._rating = Math.round(result[0].average_rating);
        }
    }

    private async placeRating(rating: number): Promise<void> {
        try {
            if (this.productId !== null) {
                await this._orderItemService.placeRating(this._userId, this.productId, rating, this._review);
                this._rating = rating;
            }
        } catch (error) {
            console.error("Error placing/updating rating:", error);
        }
    }

    private renderStars(): TemplateResult[] {
        return Array(5)
            .fill(0)
            .map(
                (_, index) => html`
                    <span 
                        class="star ${index < this._rating ? "highlighted" : ""}" 
                        data-value="${index + 1}"
                        @click="${(): Promise<void> => this.placeRating(index + 1)}"
                    >
                        ★
                    </span>
                `
            );
    }

    protected render(): TemplateResult {
        return html`
            <div class="star-rating">
                ${this.renderStars()}
                ${console.log(this._rating)}
            </div>
        `;
    }
}
