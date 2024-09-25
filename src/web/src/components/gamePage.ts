import { LitElement, TemplateResult, css, html} from "lit";
import { customElement, } from "lit/decorators.js";

@customElement("game-page")
export class gamePage extends LitElement {
    public static styles = css`

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    background-color: #fff;
  }

 nav a {
    margin: 0 15px;
    text-decoration: none;
    color: #000;
  }




    `;


public render(): TemplateResult {
    return html`

    <div class = "header">
    <input type="text" placeholder="Search" class="search-bar">
    <nav>
          <a href="#">Games</a>
          <a href="#">Merchandise</a>
          <a href="#">News</a>
        </nav>
        <div class="cart-icon">🛒</div>
    </div>

    <div class="filterSection">
        <span>Filter:</span>
        <!-- Genre dropdown -->
      <label for="genre">Genre</label>
      <select id="genre" name="genre">
        <option value="all">All Genres</option>
        <option value="action">Action</option>
        <option value="adventure">Adventure</option>
        <option value="rpg">RPG</option>
      </select>

      <!-- Rating dropdown met sterren -->
      <label for="rating">Rating</label>
      <select id="rating" name="rating">
        <option value="1">★☆☆☆☆</option>
        <option value="2">★★☆☆☆</option>
        <option value="3">★★★☆☆</option>
        <option value="4">★★★★☆</option>
        <option value="5">★★★★★</option>
      </select>

      <!-- Prijs schuifbalk -->
      <label for="price">Price</label>
      <input type="range" id="price" name="price" min="0" max="100" value="50">
    </div>

    <div class="game-grid">
      <p>This is where the games will be?</p>
    </div>
    
    `;

}

}