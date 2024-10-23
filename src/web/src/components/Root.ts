import { LitElement, TemplateResult, css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { UserService } from "../services/UserService";
import { OrderItem } from "@shared/types/OrderItem";
import { TokenService } from "../services/TokenService";
import { OrderItemService } from "../services/OrderItemService";
//import { UserHelloResponse } from "@shared/responses/UserHelloResponse";
import { Item } from "@shared/types";
import { MerchPage } from "./MerchPage";
import { gamePage } from "./gamePage";

/** Enumeration to keep track of all the different pages */
enum RouterPage {
    Home = "orderItems",
    HomePage = "Home-page",
    Login = "login",
    Register = "Create Account",
    UserInfo = "usersinfo",
    Merch = "merch",
    ProductDetail = "Detail",
    Cart = "Cart",
    Game = "game",
}

/**
 * Custom element based on Lit for the header of the webshop.
 *
 * @todo Most of the logic in this component is over-simplified. You will have to replace most of if with actual implementions.
 */
@customElement("webshop-root")
export class Root extends LitElement {
    public static styles = css`
        .order-item {
            width: 150px;
            background-color: blue float, left;
        }

        .item {
            color: black;
        }
        .order-items {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); /* Responsive grid */
            gap: 20px;
            padding: 20px;
        }

        /* Individual item styling */
        .order-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            background-color: #f9f9f9;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease;
        }

        .order-item:hover {
            transform: translateY(-5px);
        }

        .order-item img {
            width: 150px;
            height: 150px;
            object-fit: cover;
            border-radius: 8px;
            margin-bottom: 10px;
        }

        .order-item h2 {
            font-size: 18px;
            color: #333;
            margin: 10px 0 5px;
            text-align: center;
        }

        .order-item p {
            font-size: 14px;
            color: #666;
            text-align: center;
        }

        .order-item .product-price {
            font-size: 16px;
            font-weight: bold;
            color: #303655;
            margin-top: 10px;
        }

        /* Button styling for adding to cart */
        .order-item button {
            padding: 10px 15px;
            background-color: #303655;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 10px;
            transition: background-color 0.3s;
        }

        .order-item button:hover {
            background-color: #303655
        }

        .homeButton {
            width: 150px; /* Set a fixed width */
            height: 24px;
            background-color: #ecae20;
        }

        .password-guide {
            position: absolute;
            top: 10px;
            right: -270px; /* Adjust based on your layout */
            width: 250px;
            background-color: #ffffff;
            border: 2px solid #2a377b;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .password-guide h3 {
            font-size: 16px;
            color: #2a377b;
            margin-bottom: 10px;
            text-align: center;
        }

        .password-guide ul {
            list-style-type: none;
            padding: 0;
        }

        .password-guide li {
            display: flex;
            align-items: center;
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 5px;
        }

        .password-guide li.valid {
            color: #10b981; /* Green for valid criteria */
        }

        .password-guide li.invalid {
            color: #ef4444; /* Red for invalid criteria */
        }

        .password-guide li::before {
            content: "✓";
            font-weight: bold;
            margin-right: 8px;
            visibility: hidden;
        }

        .password-guide li.valid::before {
            visibility: visible;
            color: #10b981;
        }


        html,
        body {
            height: 100%; /* Zorg ervoor dat html en body 100% van de viewport hoogte zijn */
        }
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            display: flex;
            flex-direction: column; /* Plaatst elementen in kolommen */
            min-height: 100vh; /* Zorgt ervoor dat de body minimaal 100% van de hoogte van de viewport heeft */
        }
        main {
            flex: 1; /* Laat het main-element de resterende ruimte opvullen */
            padding: 20px; /* Ruimte binnen de main */
            /* Voeg hier een minimum hoogte toe om extra ruimte onderin te creëren */
            min-height: calc(100vh - 100px); /* Verminder de hoogte met de hoogte van de footer + header */
        }

        .error-messages {
            color: red;
            list-style-type: none;
            padding: 0;
            margin-top: 15px;
        }

        .error-messages li {
            margin-bottom: 5px;
        }

        header {
            background-color: #f5f5f5;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
            top: 0;
        }

        header img {
            width: 100px;
            height: auto;
        }
        nav {
            display: flex;
            justify-content: space-between; /* Zorgt ervoor dat nav-left en nav-right worden gescheiden */
            align-items: center;
            width: 100%;
            padding: 10px 20px; /* Voeg wat padding toe voor ruimte rondom de navbar */
        }

        .nav-left {
            display: flex;
            gap: 20px; /* Zorgt voor een beetje ruimte tussen de knoppen aan de linkerkant */
            align-items: center;
        }

        .nav-right {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            margin-left: auto; /* Zorgt ervoor dat nav-right naar de rechterkant wordt geduwd */
        }

        nav button {
            background-color: #f5f5f5;
            border: none;
            padding: 10px 15px;
            border-radius: 5px;
            color: #000;
            font-weight: bold;
            transition: background-color 0.3s ease;
        }

        nav button:hover {
            background-color: #ecae20; /* Gele achtergrond bij hover */
            color: #fff;
        }

        nav button:active {
            background-color: #d4981e; /* Donkerdere kleur bij klikken */
        }

        .search-bar {
            width: 300px;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
        }

        nav .logo img {
            width: 60px; /* Aanpassen naar een betere grootte */
            height: auto;
            cursor: pointer;
        }

        .formregister {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            margin: 0; /* Optioneel: Verwijder eventuele marges die centreren kunnen verstoren */
            width: 100%;
            max-width: 400px;
            padding: 20px;
            border: 2px solid #000;
            border-radius: 4px;
            background-color: #fff;
        }

        
        .loginform {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            margin: 0;
            width: 100%;
            max-width: 400px;
            padding: 20px;
            border: 2px solid #000;
            border-radius: 4px;
            background-color: #fff;
        }
        h1 {
            text-align: center;
            font-size: 24px;
            margin-bottom: 20px;
        }
        .error-message {
            color: red;
            margin-top: 10px;
            font-size: 14px;
            text-align: center;
        }

        .form-group {
            margin-bottom: 15px;
        }

        label {
            display: block;
            font-size: 14px;
            font-size: bold;
            color: #000;
            margin-bottom: 5px;
        }

        input[type="text"],
        input[type="email"],
        input[type="password"],
        input[type="date"],
        select {
            display: block;
            width: 90%;
            padding: 8px;
            border: 2px solid #000;
            border-radius: 5px;
            font-size: 12px;
            margin-bottom: 8px;
        }

        .Inlogbuttonregister {
            width: 90%;
            background-color: #303655;
            color: white;
            padding: 5px;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease;
            text-align: center;
            display: block;
        }

        .createaccountverwijzing {
            width: 90%;
            background-color: #ecae20;
            color: black;
            padding: 5px;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease;
            text-align: center;
            display: block;
        }

        #createaccountbutton {
            width: 90%;
            background-color: #ecae20;
            color: black;
            padding: 15px;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }
        #hoofdpaginabutton {
            position: absolute; /* Plaatst de knop rechtsboven */
            top: 20px;
            right: 20px;
            width: 140px; /* Vaste breedte om knop kleiner te maken */
            background-color: #303655; /* Blauwe kleur */
            color: white;
            padding: 10px 20px; /* Pas padding aan voor mooiere ruimte */
            text-align: center; /* Tekst gecentreerd in de knop */
            border: none; /* Geen rand */
            border-radius: 10px; /* Lichte afronding van hoeken */
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease, padding 0.3s ease;
            box-shadow: none; /* Geen schaduwen */
            outline: none; /* Geen focusring */
            display: flex;
            align-items: center;
            justify-content: center;
        }

        #hoofdpaginabutton button {
            background: none; /* Verwijder achtergrond van de interne knop */
            border: none; /* Verwijder rand van de interne knop */
            color: inherit; /* Kleur overnemen van de ouder */
            font: inherit; /* Lettertype en grootte overnemen van de ouder */
            cursor: pointer; /* Zorg ervoor dat de cursor blijft zoals verwacht */
            padding: 0; /* Geen extra padding */
        }

        #hoofdpaginabutton:hover {
            background-color: #303655; /* Donkerdere kleur bij hover */
        }
        .error-messages {
            margin-top: 15px;
            color: red;
        }

        .error-text {
            font-size: 14px;
            margin: 5px 0;
        }

        #hoofdpaginabutton:active {
            background-color: #303655 /* Nog donkerdere kleur bij klikken */
        }

        #hoofdpaginabutton:focus {
            outline: none; /* Verwijdert focusring */
        }

        footer {
            background-color: darkblue;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            width: 100%; /* Zorg ervoor dat de footer de volledige breedte heeft */
        }

        footer a {
            color: white;
            text-decoration: none;
            margin: 0 15px;
        }

        header .logo img {
            width: 50px; /* Verklein de breedte naar 50px */
            height: auto; /* De hoogte wordt automatisch aangepast in verhouding tot de breedte */
            cursor: pointer;
        }
        .error-message {
            color: red; /* Maak de tekst rood voor foutmeldingen */
            margin-top: 10px; /* Voeg wat ruimte toe boven de foutmelding */
            font-size: 14px; /* Maak de tekst iets groter voor zichtbaarheid */
        }
        /* Product Details CSS */
        .product-details-container {
            max-width: 800px;
            margin: 20px auto;
            padding: 20px;
            background-color: white;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .product-title {
            font-size: 28px;
            color: #303655;
            font-weight: bold;
            margin-bottom: 20px;
        }

        .product-banner {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-top: 20px;
        }

        .product-thumbnail {
            max-width: 200px;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
        }

        .price-cart {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            margin-top: 10px;
        }

        .product-price {
            font-size: 24px;
            color: #10b981;
            font-weight: bold;
            margin-bottom: 10px;
        }

        .add-to-cart {
            background-color: #303655;
            color: white;
            border-radius: 5px;
            padding: 8px 12px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }

        .add-to-cart:hover {
            background-color: #303655;
        }

        .product-meta h2 {
            font-size: 18px;
            color: #374151;
            margin-top: 15px;
        }

        .product-meta p,
        .product-meta ul {
            font-size: 16px;
            color: #6b7280;
            line-height: 1.6;
        }

    /* Filter section styling */
.filterSection {
    display: flex;
    justify-content: flex-start; /* Filters starten links */
    align-items: center;
    background-color: #303655;
    padding: 10px; /* Compact padding */
    margin-top: 10px;
    color: white;
    
}

.filterSection label {
    margin-right: 20px; /* Increased margin for better spacing */
    margin-left: 20px;
    font-weight: bold;
    color: white;
}

.filterSection select {
    padding: 5px;
    margin-right: 30px; /* Additional margin to push the dropdown further right */
    border: none;
    border-radius: 4px;
    background-color: #303655;
    color: white;
    font-size: 16px;
    width: 120px; /* Optional: increase width for better appearance */
}



/* Price slider styling */
.price-slider {
    display: flex;
    align-items: center;
}

.price-slider input[type="range"] {
    margin: 0 5px; /* Compact margin */
    
}

.price-value {
    margin-left: 10px;
    font-weight: bold;
}

/* Filter button styling */
.filterSection button {
    background-color: #303655;
    color: white;
    padding: 5px 10px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}

.filterSection button:hover {
    background-color: #505364;
}

    `;

    @state()
    private _currentPage: RouterPage = RouterPage.Home;

    @state()
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    private _isLoading: boolean = true;

    @state()
    private _productDetails: Item[] = [];

    @state()
    private _isLoggedIn: boolean = false;

    @state()
    private _orderItems: OrderItem[] = [];

    @state()
    public _cartItemsCount: number = 0;

    @state()
    private _loginErrorMessage: string | null = null;

    @state()
    private _errorMessages: string[] = [];


    @state()
    private _passwordValidationState: Record<string, boolean> = {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false,
    };



    @state() 
    private _priceValue: number = 100;

    public _userService: UserService = new UserService();
    private _orderItemService: OrderItemService = new OrderItemService();
    private _tokenService: TokenService = new TokenService();

    private _email: string = "";
    private _password: string = "";
    private _username: string = "";
    private _birthday: string = "";
    private _gender: string = "";
    private _street: string = "";
    private _housenumber: string = "";
    private _country: string = "";
    private _name: unknown;
   

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getWelcome();
        await this.getOrderItems();
    }

    /**
     * Check if the current token is valid and update the cart item total
     */
    private async getWelcome(): Promise<void> {
        //   const result: UserHelloResponse | undefined = await this._userService.getWelcome();

        //   private async getWelcome(): Promise<void> {
        this._isLoading = true; // Begin de loading state

        try {
            const result: any = await this._userService.getWelcome();
            if (result) {
                this._isLoggedIn = true;
                this._cartItemsCount = result.cartItems?.length || 0;
            } else {
                this._isLoggedIn = false;
            }
        } catch (error) {
            console.error("Error fetching welcome data:", error);
            this._isLoggedIn = false;
        }

        this._isLoading = false; // Stop de loading state
    }

    /**
     * Get all available order items
     */
    private async getOrderItems(): Promise<void> {
        const result: OrderItem[] | undefined = await this._orderItemService.getAll();

        if (!result) {
            return;
        }

        this._orderItems = result;
    }

    /**
     * Renders the components
     */
    protected render(): TemplateResult {
        let contentTemplate: TemplateResult;

        // Controleer de huidige pagina om te bepalen of de details moeten worden weergegeven
        if (this._currentPage === RouterPage.ProductDetail) {
            return this.renderDetails(); // renderDetails wordt hier aangeroepen als de pagina ProductDetail is
        }

        // Gebruik de switch-statement voor andere pagina’s
        switch (this._currentPage) {
            case RouterPage.Login:
                contentTemplate = this.renderLogin();
                break;
            case RouterPage.Register:
                contentTemplate = this.renderRegister();
                break;
            case RouterPage.UserInfo:
                contentTemplate = html`<user-page-info></user-page-info>`;
                break;
            case RouterPage.Merch:
                contentTemplate = html`<merch-page></merch-page>`;
                break;
            case RouterPage.Game:
                contentTemplate = html`<game-page></game-page>`;
                break;
            case RouterPage.Cart:
                contentTemplate = html`<shopping-cart></shopping-cart>`;
                break;
            default:
                contentTemplate = this.renderHome();
        }

        return html`
            <body>
                <header>
                    <nav>
                        <div
                            class="logo"
                            @click=${(): void => {
                                this._currentPage = RouterPage.HomePage;
                                console.log("click");
                            }}
                        >
                            <img src="/assets/img/logo.png" alt="Logo" />
                        </div>

                        <div
                            @click=${(): void => {
                                this._currentPage = RouterPage.Home;
                            }}
                        >
                            <button>Homepage</button>
                        </div>

                        <div
                            @click=${(): void => {
                                this._currentPage = RouterPage.UserInfo;
                            }}
                        >
                            <button>User Profile</button>
                        </div>

                        ${this.renderLoginInNav()} ${this.renderRegisterInNav()}
                        ${this.renderCartInNav()}${this.renderMerchInNav()}${this.renderGameInNav()}
                        ${this._currentPage === RouterPage.Game || this._currentPage === RouterPage.Merch
                            ? html`${this.renderSearchInNav()}`
                            : nothing}
                        <div class="nav-right">${this.renderLogoutInNav()}</div>
                    </nav>
                </header>
                <div class="filterContainer">${this.renderFilter()}</div>
                <main>${contentTemplate}</main>
                <footer>Copyright &copy; Luca Stars 2024</footer>
            </body>
        `;
    }

    /**
     * Get product info by id
     */
    private async getItemById(id: string): Promise<void> {
        console.log("Fetching item by ID:", id);
        // eslint-disable-next-line @typescript-eslint/typedef
        const result = (await this._orderItemService.getProductById(id))?.map((orderItem) => ({
            ...orderItem,
            item_id: orderItem.id, // Zet 'id' om naar 'item_id'
        })) as unknown as Item[];

        if (!result) {
            console.error("No details found for item ID:", id);
            return;
        }

        console.log("Item details fetched:", result);
        this._productDetails = result;
    }

    /**
     * Handler for the login form
     */
    private async submitLoginForm(): Promise<void> {
        this._errorMessages = [];

        if (!this._email || !this._password) {
            this._loginErrorMessage = "Please fill in all required fields.";
            return;
        }

        const result: { success: boolean; message?: string } = await this._userService.login({
            email: this._email,
            password: this._password,
        });

        if (result.success) {
            this._loginErrorMessage = null; // Geen foutmelding meer na succesvolle inlog
            await this.getWelcome();

            this._currentPage = RouterPage.Home;
        } else {
            alert("Failed to login!");
        }
    }

    // Methode voor wachtwoordvalidatie
    private validatePassword(password: string): string[] {
        const passwordErrors: string[] = []; // Voeg hier een expliciete type-aanduiding toe

        // Definieer een array van regels met elk een regex en een foutmelding
        const validationRules: { validatiePassword: RegExp; error: string }[] = [
            { validatiePassword: /.{8,}/, error: "Password must be at least 8 characters long." },
            { validatiePassword: /[A-Z]/, error: "Password must contain at least one uppercase letter." },
            { validatiePassword: /[a-z]/, error: "Password must contain at least one lowercase letter." },
            { validatiePassword: /\d/, error: "Password must contain at least one number." },
            {
                validatiePassword: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
                error: "Password must contain at least one special character (!@#$%^&*()_+-=[]{};':\"\\|,.<>/?).",
            },
        ];

        // Voor elke regel, controleer of het wachtwoord voldoet
        validationRules.forEach((rule) => {
            if (!rule.validatiePassword.test(password)) {
                passwordErrors.push(rule.error);
            }
        });

        return passwordErrors;
    }


    private async submitRegisterForm(): Promise<void> {
        // Reset foutmeldingen
        this._errorMessages = [];
        
        // Check voor ontbrekende velden
        if (!this._email || !this._password || !this._username || !this._gender || !this._Dateofbirth || !this._street || !this._housenumber || !this._country) {
        this._errorMessages.push("All fields are required. Please fill in all the information.");
        }
        
        
        // Valideer e-mailadres
        const emailRegex: RegExp = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(this._email)) {
        this._errorMessages.push("Please enter a valid email address.");
        }
        
        
        
        // Wachtwoordvalidatie
        const passwordErrors: string[] = this.validatePassword(this._password);
        this._errorMessages = [...this._errorMessages, ...passwordErrors];
        
        if (this._errorMessages.length > 0) {
        return;
        }
        
        // Ga verder met de registratie als er geen fouten zijn
        const result: boolean = await this._userService.register({
        email: this._email,
        password: this._password,
        username: this._username,
        gender: this._gender,
        Dateofbirth: this._Dateofbirth,
        street: this._street,
        houseNumber: this._housenumber,
        country: this._country,
        });
        
        if (result) {
        // Display a success message with redirect notice
        alert("Successfully registered! You will be redirected to the login page.");
        
        // Optionally, add a brief delay before redirecting
        setTimeout(() => {
        this._currentPage = RouterPage.Login;
        }, 2000); // Delay in milliseconds
        } else {
        this._errorMessages.push("Failed to register.");
        }
        }
        
    /**
     * Handler for the cart button
     */
    //  private async clickCartButton(): Promise<void> {
    //    const result: UserHelloResponse | undefined = await this._userService.getWelcome();

    //    if (!result) {
    //       return;
    //   }

    //   this._cartItemsCount = result.cartItems?.length || 0;

    //  alert(
    //    `Hallo ${result.email}!\r\n\r\nJe hebt de volgende producten in je winkelmandje:\r\n- ${
    //          result.cartItems?.join("\r\n- ") || "Geen"
    //    }`
    //  );
    //}
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    private clickCartButton(): TemplateResult {
        return html`
            <div>
                <button @click=${(event: Event): void => this.navigateToCart(event)}>Cart</button>
            </div>
        `;
    }

    /**
     * Handler for the logout button
     */
    private async clickLogoutButton(): Promise<void> {
        await this._userService.logout();

        this._tokenService.removeToken();

        this._isLoggedIn = false;
    }

    /**
     * Handler for the "Add to cart"-button
     *
     * @param orderItem Order item to add to the cart
     */
    private async addItemToCart(orderItem: OrderItem): Promise<void> {
        const result: number | undefined = await this._userService.addOrderItemToCart(orderItem.item_id);

        if (!result) {
            return;
        }

        this._cartItemsCount = result;
    }

    /**
     * Loads item details based on the provided ID and navigates to the details page.
     *
     * @param id The ID of the item to load details for
     */
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    private async loadItemDetails(id: string): Promise<void> {
        console.log("Loading item details for ID:", id);
        if (!id || id === "undefined") {
            console.error("Invalid product ID.");
            return;
        }
        window.history.pushState({}, "", `/product-detail?id=${id}`);
        this._currentPage = RouterPage.ProductDetail;
        await this.getItemById(id);
    }

    /**
     * Renders the home page, which contains a list of all order items.
     */
    private renderHome(): TemplateResult {
        // Controleer of er items zijn
        const orderItems: TemplateResult[] = this.renderOrderItems();

        return html`
            <h1>Welkom op de Luca Stars webshop!</h1>

            ${this._isLoggedIn
                ? nothing
                : html`<p>Je moet ingelogd zijn om producten aan je winkelmandje toe te kunnen voegen!</p>`}

            <div class="order-items">${orderItems}</div>
        `;
    }

    /**
     * Renders a single order item
     *
     * @param orderItem Order item to render
     */
    private renderOrderItems(): TemplateResult[] {
        return this._orderItems.map((orderItem) => {
            return html`
                <div class="order-item">
                    <img src="https://via.placeholder.com/150" alt="${orderItem.name}" />
                    <h2>${orderItem.name}</h2>
                    <p>${orderItem.description}</p>
                    <p class="product-price">€${orderItem.price}</p>
                    ${this._isLoggedIn
                        ? html`<button
                              @click=${async (): Promise<void> => await this.addItemToCart(orderItem)}
                          >
                              Add to Cart
                          </button>`
                        : nothing}
                </div>
            `;
        });
    }

    /**
     * Renders the login page
     */
    private renderLogin(): TemplateResult {
        return html`
            <div class="loginform">
                <h2>Login to Your Account</h2>

                ${this.renderEmail()} ${this.renderPassword()}

                <!-- Toon foutmelding hier als er een is -->
                ${this._loginErrorMessage
                    ? html`<p class="error-message">${this._loginErrorMessage}</p>`
                    : nothing}

                <div>
                    <button class="Inlogbuttonregister" @click="${this.submitLoginForm}" type="button">
                        Log In
                    </button>
                </div>

                <div>
                    Or
                    <button
                        class="createaccountverwijzing"
                        @click="${(): void => {
                            this._currentPage = RouterPage.Register;
                        }}"
                    >
                        Registreer
                    </button>
                    je door hier te klikken.
                </div>
            </div>
     `;
    }

    /**
     * Renders the register page
     */
     /**
     * Renders the register page
     */
     private renderRegister(): TemplateResult {
        return html`
            <div class="formregister">
                <div>
                    <label for="username">Username</label>
                    <input
                        class="input-field"
                        type="text"
                        name="username"
                        placeholder="Username"
                        .value=${this._username}
                        @change=${this.onChangeName}
                    />
                </div>
    
                ${this.renderEmail()}
                ${this.renderPassword()}
                ${this.renderDateofbirth()}
                ${this.Gender()}
                ${this.renderStreet()}
                ${this.renderHouseNumber()}
                ${this.renderCountry()}
    
                <!-- Toon foutmeldingen hier -->
                ${this._errorMessages.length > 0
                    ? html`<ul class="error-messages">
                        ${this._errorMessages.map((message) => html`<li>${message}</li>`)}
                      </ul>`
                    : nothing}
    
                <div>
                    <button id="createaccountbutton" @click="${this.submitRegisterForm}" type="button">
                        Create Account
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Renders the details page
     */
    private renderDetails(): TemplateResult {
        if (!this._productDetails || this._productDetails.length === 0) {
            console.error("Product details zijn niet geladen of ontbreken.");
            return html`<div>Productgegevens laden... Even geduld alstublieft.</div>`;
        }

        // Debugging bericht om te verifiëren dat _productDetails data heeft
        console.log("Rendering product details:", this._productDetails);

        return html`
            <div class="product-details-container">
                <h1 class="product-title">${this._productDetails[0]?.name ?? "Naam onbekend"}</h1>
                <div class="product-banner">
                    <img
                        class="product-thumbnail"
                        src="${this._productDetails[0]?.thumbnail_url ?? ""}"
                        alt="Product Thumbnail"
                    />
                    <div class="price-cart">
                        <p class="product-price">€${this._productDetails[0]?.price ?? "Prijs onbekend"}</p>
                        <button class="add-to-cart">Add to Cart</button>
                    </div>
                </div>

                <div class="product-meta">
                    <div class="product-details">
                        <h2>Description</h2>
                        <p>${this._productDetails[0]?.description ?? "Beschrijving niet beschikbaar"}</p>
                    </div>
                    <div class="product-metadata">
                        <h2>Information</h2>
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

    /**
     * Renders the merch page
     */

    private renderMerchInNav(): TemplateResult {
        return html`
            <div>
                <button @click=${(event: Event): void => this.navigateToMerch(event)}>Merch</button>
            </div>
        `;
    }

    private renderGameInNav(): TemplateResult {
        return html`
            <div>
                <button @click=${(event: Event): void => this.navigateToGame(event)}>Game</button>
            </div>
        `;
    }

    /**
     * Renders the login button in the navigation
     */
    private renderLoginInNav(): TemplateResult {
        if (this._isLoggedIn) {
            return html``;
        }

        return html`<div
            @click=${(): void => {
                this._currentPage = RouterPage.Login;
            }}
        >
            <button id="login-button">Login</button>
        </div> `;
    }

    /**
     * Renders the register button in the navigation
     */
    private renderRegisterInNav(): TemplateResult {
        if (this._isLoggedIn) {
            return html``;
        }

        return html` <div
            @click=${(): void => {
                this._currentPage = RouterPage.Register;
            }}
        ></div>`;
    }

    private navigateToMerch(event: Event): void {
        event.preventDefault();
        this._currentPage = RouterPage.Merch;
    }

    private navigateToGame(event: Event): void {
        event.preventDefault();
        this._currentPage = RouterPage.Game;
    }

    private navigateToCart(event: Event): void {
        event.preventDefault();
        this._currentPage = RouterPage.Cart;
    }

    /**
     * Renders the cart button in the navigation
     */
    private renderCartInNav(): TemplateResult {
        if (!this._isLoggedIn) {
            return html``;
        }

        return html`<div
            @click=${(): void => {
                this._currentPage = RouterPage.Cart;
            }}
        >
            <button id="Cart">Cart</button>
        </div> `;
    }

    private getMerchPageInstance(): MerchPage | null {
        const merchPageElement: MerchPage = this.shadowRoot?.querySelector("merch-page") as MerchPage;
        return merchPageElement || null;
    }

    private renderSearchInNav(): TemplateResult {
        const handleSearchInput: any = (event: Event, ) => {
            const merchPageInstance: MerchPage | null = this.getMerchPageInstance();
            const gamePageInstance: gamePage | null = this.getGamePageInstance();

            if (merchPageInstance) {
                merchPageInstance.handleSearchInputMerch(event);
            } else if (gamePageInstance) {
                gamePageInstance.handleSearchInput(event);
            }
        };


        return html`
            <div class="search-bar">
                <input type="text" placeholder="Search..." @input="${handleSearchInput}" />
            </div>
        `;
    }

    
    private getGamePageInstance(): gamePage | null {
        const gamePageElement: gamePage = this.shadowRoot?.querySelector("game-page") as gamePage;
        return gamePageElement || null;
    }

//this de handlegenre function from gamepage (the eventlistener)
    private handleGenreChange(event: Event): void {
         // Get the gamePage instance using the function above the shadow Dom
        const gamePage: gamePage | null = this.getGamePageInstance();
         // If a gamePage is found (not null), call the handleGenreChange function on that gamePage
        if (gamePage !== null) {
            gamePage.handleGenreChange(event); // Pass the event to the game-page method
        } else {
            //if the game is not found it wil give error 
            console.error("Game page not found!");
        }
    }
    

    private handlePriceChange(event: Event): void {
        const gamePage: gamePage | null = this.getGamePageInstance();
        if (gamePage !== null) {
          gamePage.handlePriceChange(event);  // Forward the event to gamePage's handler
        } else {
          console.error("Cannot find game-page instance to handle price change.");
        }
      
        // Update the _priceValue locally as well for displaying the updated price in roots
        const target: HTMLInputElement = event.target as HTMLInputElement;
        this._priceValue = Number(target.value);
      }



    /**
     * Renders the logout button in the navigation
     */
    private renderLogoutInNav(): TemplateResult {
        if (!this._isLoggedIn) {
            return html``;
        }

        return html`
            <div class="cart-icon">🛒</div>
            <div @click=${this.clickLogoutButton}>
                <button>Logout</button>
            </div>
        `;
    }

    /**
     * Renders the e-mail input field with change-tracking
     */
    private renderEmail(): TemplateResult {
        return html`
            <div>
                <label for="email">E-mail</label>
                <input
                    class="input-field"
                    type="email"
                    name="email"
                    placeholder="test@test.nl"
                    .value=${this._email}
                    @change=${this.onChangeEmail}
                />
            </div>
        `;
    }

    private Gender(): TemplateResult {
        return html`
            <div>
                <label for="gender">Gender</label>
                <select
                    class="input-field"
                    name="gender"
                    .value=${this._gender}
                    @change=${this.onChangeGender}
                >
                    <option value="">-- Make a choice --</option>
                    <option value="Man">Male</option>
                    <option value="Vrouw">Female</option>
                    <option value="Zeg ik liever niet">Prefer not to say</option>
                </select>
            </div>
        `;
    }

    private renderDateofbirth(): TemplateResult {
        return html`
            <div>
                <label for="dateofbirth">Date of Birth</label>
                <input
                    class="input-field"
                    type="date"
                    name="dateofbirth"
                    placeholder="03-06-2006"
                    .value=${this._birthday}
                    @change=${this.onDateofbirth}
                />
            </div>
        `;
    }

    /**
     * Renders the password input field with change-tracking
     */
     /**
     * Renders the password input field with change-tracking
     */
     private renderPassword(): TemplateResult {
        return html`
            <div style="position: relative;">
                <label for="password">Password</label>
                <input
                    class="input-field"
                    type="password"
                    name="password"
                    placeholder="Password"
                    .value=${this._password}
                    @input=${this.onChangePassword}
                />
    
                <!-- Conditionally display the password guide only on the registration page -->
                ${this._currentPage === RouterPage.Register
                    ? html`
                        <div class="password-guide">
                            <h3>Password Requirements</h3>
                            <ul>
                                <li class=${this._passwordValidationState.length ? "valid" : "invalid"}>
                                    Minimum 8 characters
                                </li>
                                <li class=${this._passwordValidationState.uppercase ? "valid" : "invalid"}>
                                    At least one uppercase letter
                                </li>
                                <li class=${this._passwordValidationState.lowercase ? "valid" : "invalid"}>
                                    At least one lowercase letter
                                </li>
                                <li class=${this._passwordValidationState.number ? "valid" : "invalid"}>
                                    At least one number
                                </li>
                                <li class=${this._passwordValidationState.specialChar ? "valid" : "invalid"}>
                                    At least one special character (!@#$%^&*)
                                </li>
                            </ul>
                        </div>
                      `
                    : nothing}
            </div>
        `;
                }
    private renderCountry(): TemplateResult {
        return html`
            <div>
                <label for="country">Country</label>
                <input
                    class="input-field"
                    type="text"
                    name="Country"
                    placeholder="Country"
                    .value=${this._country}
                    @change=${this.onCountry}
                />
            </div>
        `;
    }

    private renderStreet(): TemplateResult {
        return html`
            <div>
                <label for="street">Street</label>
                <input
                    class="input-field"
                    type="text"
                    name="Street"
                    placeholder="Streetname"
                    .value=${this._street}
                    @change=${this.onStreet}
                />
            </div>
        `;
    }

    private renderHouseNumber(): TemplateResult {
        return html`
            <div>
                <label for="HouseNumber">House Number</label>
                <input
                    class="input-field"
                    type="text"
                    name="House Number"
                    placeholder="House Number"
                    .value=${this._housenumber}
                    @change=${this.onHousenumber}
                />
            </div>
        `;
    }
    

    private renderFilter(): TemplateResult {
        if (this._currentPage === RouterPage.Game) {
            return html`
                <div class="filterSection">
                    <span>Filter:</span>
                    <label for="genre">Genre</label>
                    <select id="genre" name="genre" @change="${this.handleGenreChange}">
                        <option value="all">All Genres</option>
                        <option value="adventure">Adventure</option>
                        <option value="puzzle">Puzzle</option>
                        <option value="fantasy">Fantasy</option>
                        <option value="action">Action</option>
                        <option value="rpg">RPG</option>
                        <option value="mystery">Mystery</option>
                        <option value="horror">Horror</option>
                    </select>
    
                   
    
                    <div class="price-slider">
                        <label for="price">Price:</label>
                        <input
                            type="range"
                            id="price"
                            name="price"
                            min="0"
                            max="100"
                            value="${this._priceValue}"
                            @input="${this.handlePriceChange}"
                        />
                        <span class="price-value">€${this._priceValue}</span>
                    </div>
                </div>
            `;
        
            
        } 
         // Return an empty html template if _currentPage is not RouterPage.Game
         return html``;
    }
    

    /**
     * Handles changes to the e-mail input field
     */
    private onChangeEmail(event: InputEvent): void {
        this._email = (event.target as HTMLInputElement).value;
    }

    /**
     * Handles changes to the password input field
     */
    private onChangePassword(event: InputEvent): void {
        this._password = (event.target as HTMLInputElement).value;
    }

    /**
     * Handles changes to the name input field
     */
    private onChangeName(event: InputEvent): void {
        this._name = (event.target as HTMLInputElement).value;
    }

    private onChangeGender(event: InputEvent): void {
        this._gender = (event.target as HTMLInputElement).value;
    }

    private onDateofbirth(event: InputEvent): void {
        this._birthday = (event.target as HTMLInputElement).value;
    }
    private onStreet(event: InputEvent): void {
        this._street = (event.target as HTMLInputElement).value;
    }

    private onHousenumber(event: InputEvent): void {
        this._housenumber = (event.target as HTMLInputElement).value;
    }

    private onCountry(event: InputEvent): void {
        this._country = (event.target as HTMLInputElement).value;
    }
}
