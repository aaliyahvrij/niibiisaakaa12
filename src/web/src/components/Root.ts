import { LitElement, TemplateResult, css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { UserService } from "../services/UserService";
import { OrderItem } from "@shared/types/OrderItem";
import { TokenService } from "../services/TokenService";
import { OrderItemService } from "../services/OrderItemService";
import { UserHelloResponse } from "@shared/responses/UserHelloResponse";
import { Item } from "@shared/types";

/** Enumeration to keep track of all the different pages */
enum RouterPage {
    Home = "orderItems",
    Login = "login",
    Register = "Create Account",
    UserInfo = "usersinfo",
    Merch = "merch",
}

/**
 * Custom element based on Lit for the header of the webshop.
 */
@customElement("webshop-root")
export class Root extends LitElement {
    public static styles = css`
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            display: flex;
            justify-content: center; /* Horizontaal centreren */
            align-items: center; /* Verticaal centreren */
            min-height: 100vh; /* Zorg ervoor dat de body de volledige hoogte van het scherm heeft */
            margin: 0;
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
            background-color: #2a377b;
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
            background-color: #2a377b; /* Blauwe kleur */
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
            background-color: #1f2c5d; /* Donkerdere kleur bij hover */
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
            background-color: #1a2447; /* Nog donkerdere kleur bij klikken */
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
            position: absolute;
            bottom: 0;
            width: 100%;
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
    `;

    @state()
    private _currentPage: RouterPage = RouterPage.Home;

    @state()
    private _isLoading: boolean = true;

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

    public async connectedCallback(): Promise<void> {
        super.connectedCallback();

        await this.getWelcome();
        await this.getOrderItems();
    }

    /**
     * Check if the current token is valid and update the cart item total
     */

    private async getWelcome(): Promise<void> {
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
     * Get product info by id
     */
    private async getItemById(id: string): Promise<void> {
        const result: Item[] | undefined = await this._orderItemService.getProductById(id);

        if (!result) {
            return;
        }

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
            this._loginErrorMessage = "Incorrect password or email";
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

    // Verwerken van het registratieformulier
    private async submitRegisterForm(): Promise<void> {
        // Reset foutmeldingen
        this._errorMessages = [];

        // Check voor ontbrekende velden
        if (
            !this._email ||
            !this._password ||
            !this._username ||
            !this._gender ||
            !this._birthday ||
            !this._street ||
            !this._housenumber ||
            !this._country
        ) {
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

        // Als er fouten zijn, stop het proces en toon de fouten
        if (this._errorMessages.length > 0) {
            return;
        }

        // Ga verder met de registratie als er geen fouten zijn
        const result: boolean = await this._userService.register({
            email: this._email,
            password: this._password,
            username: this._username,
            gender: this._gender,
            birthday: this._birthday,
            street: this._street,
            housenumber: this._housenumber,
            country: this._country,
        });

        if (result) {
            alert("Successfully registered!");
            this._currentPage = RouterPage.Login;
        } else {
            this._errorMessages.push("Failed to register.");
        }
    }

    /**
     * Handler for the cart button
     */
    private async clickCartButton(): Promise<void> {
        const result: UserHelloResponse | undefined = await this._userService.getWelcome();

        if (!result) {
            return;
        }

        this._cartItemsCount = result.cartItems?.length || 0;

        alert(
            `Hallo ${result.email}!\r\n\r\nJe hebt de volgende producten in je winkelmandje:\r\n- ${
                result.cartItems?.join("\r\n- ") || "Geen"
            }`
        );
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
        const result: number | undefined = await this._userService.addOrderItemToCart(orderItem.id);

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
    private async loadItemDetails(id: string): Promise<void> {
        await this.getItemById(id); // Fetch item details using the ID
        this._currentPage = RouterPage.Details; // Navigate to the details page
    }

    /**
     * Renders the components
     */
    protected render(): TemplateResult {
        let contentTemplate: TemplateResult;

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
            default:
                contentTemplate = this.renderHome();
        }

        return html`
            <header>
                <nav>
                    <!-- Linker sectie van de navbar (links uitgelijnd) -->
                    <div class="nav-left">
                        <div
                            class="logo"
                            @click=${(): void => {
                                this._currentPage = RouterPage.Home;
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

                        <!-- Zorg ervoor dat renderLoginInNav() hier wordt aangeroepen -->
                        ${this.renderLoginInNav()} ${this.renderRegisterInNav()} ${this.renderCartInNav()}
                    </div>

                    <!-- Rechter sectie van de navbar (rechts uitgelijnd) -->
                    <div class="nav-right">${this.renderLogoutInNav()} ${this.renderMerchInNav()}</div>
                </nav>
            </header>
            <main>${contentTemplate}</main>
            <footer>Copyright &copy; Luca Stars 2024</footer>
        `;
    }

    /**
     * Renders the home page, which contains a list of all order items.
     */
    private renderHome(): TemplateResult {
        const orderItems: TemplateResult[] = this._orderItems.map((e) => this.renderOrderItem(e));

        if (orderItems.length === 0) {
            return html`<div class="order-items">Laden... Even geduld alstublieft.</div> `;
        }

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
    private renderOrderItem(orderItem: OrderItem): TemplateResult {
        return html`
            <div class="order-item">
                <h2>${orderItem.name}</h2>
                <p>${orderItem.description}</p>

                <button @click=${(): void => this.loadItemDetails(orderItem.id)}>Load Item Details</button>

                ${this._isLoggedIn
                    ? html`<button @click=${async (): Promise<void> => await this.addItemToCart(orderItem)}>
                          Toevoegen aan winkelmandje
                      </button>`
                    : nothing}
            </div>
        `;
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
                        Create Account
                    </button>
                </div>
            </div>
        `;
    }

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

                ${this.renderEmail()} ${this.renderPassword()} ${this.renderDateofbirth()} ${this.Gender()}
                ${this.renderStreet()} ${this.renderHouseNumber()} ${this.renderCountry()}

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
     * Renders the merch page
     */

    private renderMerchInNav(): TemplateResult {
        return html`
            <div>
                <a href="#" @click=${(event: Event): void => this.navigateToMerch(event)}>Merch</a>
            </div>
        `;
    }

    /**
     * Renders the merch page
     */

    private renderMerchInNav(): TemplateResult {
        return html`
            <div>
                <a href="#" @click=${(event: Event): void => this.navigateToMerch(event)}>Merch</a>
            </div>
        `;
    }

    /**
     * Renders the details page
     */
    private renderDetails(): TemplateResult {
        return html`
            <div class="product-details-container">
                <h1 class="product-title">${this._productDetails[0].name}</h1>

                <div class="product-banner">
                    <img
                        class="product-thumbnail"
                        src="${this._productDetails[0].thumbnail_url}"
                        alt="Product Thumbnail"
                    />
                    <div class="price-cart">
                        <p class="product-price">€${this._productDetails[0].price}</p>
                        <button class="add-to-cart">Add to Cart</button>
                    </div>
                </div>

                <div class="product-meta">
                    <div class="product-details">
                        <h2>Description</h2>
                        <p>${this._productDetails[0].description}</p>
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
     * Renders the login button in the navigation
     */
    private renderLoginInNav(): TemplateResult {
        if (this._isLoggedIn) {
            return html``;
        }

        return html`
            <div
                @click=${(): void => {
                    this._currentPage = RouterPage.Login;
                }}
            >
                <button id="login-button">Login</button>
            </div>
        `;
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

    /**
     * Renders the cart button in the navigation
     */
    private renderCartInNav(): TemplateResult {
        if (!this._isLoggedIn) {
            return html``;
        }

        return html`<div @click=${this.clickCartButton}>
            <button>Winkelmandje (${this._cartItemsCount} producten)</button>
        </div>`;
    }

    /**
     * Renders the logout button in the navigation
     */
    private renderLogoutInNav(): TemplateResult {
        if (!this._isLoggedIn) {
            return html``;
        }

        return html`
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
    private renderPassword(): TemplateResult {
        return html`
            <div>
                <label for="password">Password</label>
                <input
                    class="input-field"
                    type="password"
                    name="password"
                    placeholder="Password"
                    .value=${this._password}
                    @change=${this.onChangePassword}
                />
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
        this._username = (event.target as HTMLInputElement).value;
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
