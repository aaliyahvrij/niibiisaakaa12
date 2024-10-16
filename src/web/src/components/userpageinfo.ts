import { LitElement, html, css, TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { UserService } from "../services/UserService";
import { UserData } from "@shared/types";

/**
 * Custom element voor de User Info pagina, waar gebruikers hun persoonlijke gegevens kunnen bekijken en wijzigen.
 */
@customElement("user-page-info")
export class UserPageInfo extends LitElement {
    public static styles = css`
    html, body {
    height: 120%; /* Zorg dat de pagina zoveel ruimte kan innemen als nodig is */
    margin: 0;
    padding: 0;
    overflow-y: auto; /* Zorg dat de pagina kan scrollen */
}

body {
    display: block;
    padding: 20px; /* Optioneel: Voeg wat padding toe rond het formulier */
}

.form {
    display: flex;
    flex-direction: column;
    gap: 15px;
    width: 100%;
    max-width: 400px;
    margin: 5px auto; /* Centraal uitlijnen */
    padding: 10px;
    border: 2px solid #000;
    border-radius: 4px;
    background-color: #fff;
    box-sizing: border-box; /* Inclusief padding in de breedteberekening */
}


    .form label {
        font-size: 14px;
        font-weight: bold;
        color: #000;
        display: block;
        margin-bottom: 5px;
    }

    .form input[type="text"],
    .form input[type="email"],
    .form input[type="password"],
    .form input[type="date"] {
        width: 90%;
        padding: 10px;
        border: 2px solid #000;
        border-radius: 5px;
        font-size: 14px;
    }

    .form select {
        width: 95%;
        padding: 10px;
        border: 2px solid #000;
        border-radius: 5px;
        font-size: 14px;
    }

    .form button {
        width: 90%;
        background-color: #ecae20;
        color: black;
        padding: 12px;
        border: none;
        border-radius: 10px;
        font-size: 16px;
        cursor: pointer;
        transition: background-color 0.3s ease;
        text-align: center;
        display: block;
        margin: auto;
    }

    .form button:hover {
        background-color: #d4a017;
    }

    .success-message {
        color: green;
        font-size: 14px;
        margin-top: 20px;
        text-align: center;
    }

    .error-message {
        color: red;
        font-size: 14px;
        margin-top: 20px;
        text-align: center;
    }

    h1 {
        text-align: center;
        font-size: 24px;
        margin-bottom: 20px;
    }
`;


  @state()
  private _userData: UserData | null = null;

  @state()
  private _loading: boolean = true;

  @state()
  private _error: string | null = null;

  @state()
  private _successMessage: string | null = null;

  private _userService: UserService = new UserService();

  // Lifecycle hook - get user data when component is attached to DOM
  public async connectedCallback(): Promise<void> {
    super.connectedCallback();
    await this._fetchUserInfo();
  }

  // Fetch user info
  private async _fetchUserInfo(): Promise<void> {
    this._loading = true;
    this._successMessage = null; // Reset de succesmelding bij het opnieuw laden van de data
    try {
        const userInfo: UserData | undefined = await this._userService.getUserInfo();
        if (userInfo) {
            this._userData = userInfo;
        } else {
            this._error = "Log in before you go here.";
        }
    } catch (err) {
        this._error = "Error fetching user data.";
    } finally {
        this._loading = false;
    }
}


  // Form submit handler to update user info
  private async _submitForm(e: Event): Promise<void> {
    e.preventDefault();

    const formData: {
      name: string;
      email: string;
      password: string;
      gender: string;
      dateofBirth: string;
      street: string;
      housenumber: string;
      country: string;
    } = {
      name: (this.shadowRoot!.querySelector("#name") as HTMLInputElement).value,
      email: (this.shadowRoot!.querySelector("#email") as HTMLInputElement).value,
      password: (this.shadowRoot!.querySelector("#password") as HTMLInputElement).value,
      gender: (this.shadowRoot!.querySelector("#gender") as HTMLSelectElement).value,
      dateofBirth: (this.shadowRoot!.querySelector("#dateofBirth") as HTMLInputElement).value,
      street: (this.shadowRoot!.querySelector("#street") as HTMLInputElement).value,
      housenumber: (this.shadowRoot!.querySelector("#housenumber") as HTMLInputElement).value,
      country: (this.shadowRoot!.querySelector("#country") as HTMLInputElement).value,
    };

    try {
      const success: boolean = await this._userService.updateUserInfo(formData);
      if (success) {
        this._successMessage = "User info updated successfully!"; // Zet het succesbericht
        this._error = null; // Reset eventuele foutmeldingen
        await this._fetchUserInfo(); // Refresh the data
      } else {
        this._successMessage = null;
        this._error = "Failed to update user info.";
      }
    } catch (err) {
      this._successMessage = null;
      this._error = "An error occurred while updating.";
    }
  }

  // Render the form with user data
  protected render(): TemplateResult {
    if (this._loading) {
        return html`<p>Laden... Even geduld alstublieft.</p>`;
    }

    if (this._error) {
        return html`<p class="error-message">${this._error}</p>`;
    }

    if (!this._userData) {
        return html`<p>Geen gegevens beschikbaar.</p>`;
    }

    return html`
        <form class="form" @submit=${this._submitForm}>
            <div>
                <label for="name">Username:</label>
                <input type="text" id="name" .value=${this._userData.username || ""} />
            </div>

            <div>
                <label for="email">Email:</label>
                <input type="email" id="email" .value=${this._userData.email || ""} />
            </div>

            <div>
                <label for="password">New Password</label>
                <input type="password" id="password" placeholder="Wachtwoord (optioneel)" />
            </div>

            <div>
                <label for="gender">Gender:</label>
                <select id="gender">
                    <option value="Man" ?selected=${this._userData.gender === "Man"}>Man</option>
                    <option value="Vrouw" ?selected=${this._userData.gender === "Vrouw"}>Vrouw</option>
                    <option value="Zeg ik liever niet" ?selected=${this._userData.gender === "Zeg ik liever niet"}>Zeg ik liever niet</option>
                </select>
            </div>

            <div>
                <label for="dateofBirth">DateofBirth</label>
                <input type="date" id="dateofBirth" .value=${this._userData.dateofBirth || ""} />
            </div>

            <div>
                <label for="street">Street:</label>
                <input type="text" id="street" .value=${this._userData.street || ""} />
            </div>

            <div>
                <label for="housenumber">Housenumber:</label>
                <input type="text" id="housenumber" .value=${this._userData.housenumber || ""} />
            </div>

            <div>
                <label for="country">Country:</label>
                <input type="text" id="country" .value=${this._userData.country || ""} />
            </div>

            <button type="submit">Update Info</button>
        </form>

        <!-- Toon een succes- of foutbericht onderin het formulier -->
        ${this._successMessage ? html`<p class="success-message">${this._successMessage}</p>` : ""}
        ${this._error ? html`<p class="error-message">${this._error}</p>` : ""}
    `;
  }
}

