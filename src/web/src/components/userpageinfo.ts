import { LitElement, html, css, TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { UserService } from "../services/UserService";
import { UserData } from "@shared/types";

@customElement("user-page-info")
export class UserPageInfo extends LitElement {
  // Define CSS styles for the component's UI
  public static styles = css`
    html, body {
      height: 120%; /* Ensures the page takes up as much space as needed */
      margin: 0;
      padding: 0;
      overflow-y: auto; /* Allows vertical scrolling */
    }

    body {
      display: block;
      padding: 20px; /* Adds padding around the form for layout */
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 15px; /* Space between form elements */
      width: 100%;
      max-width: 400px; /* Limits form width for readability */
      margin: 5px auto; /* Centers the form on the page */
      padding: 10px;
      border: 2px solid #000;
      border-radius: 4px;
      background-color: #fff;
      box-sizing: border-box; /* Includes padding in width calculation */
    }

    .form label {
      font-size: 14px;
      font-weight: bold;
      color: #000;
      display: block;
      margin-bottom: 5px; /* Adds space below labels */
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
      background-color: #ecae20; /* Sets button background color */
      color: black;
      padding: 12px;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      cursor: pointer; /* Pointer on hover */
      transition: background-color 0.3s ease; /* Smooth color change on hover */
      text-align: center;
      display: block;
      margin: auto;
    }

    .form button:hover {
      background-color: #d4a017; /* Darkens button color on hover */
    }

    .success-message {
      color: green; /* Green color for success messages */
      font-size: 14px;
      margin-top: 20px;
      text-align: center;
    }

    .error-message {
      color: red; /* Red color for error messages */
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

  @state() private _userData: UserData | null = null; // Stores fetched user data; initially null
  @state() private _loading: boolean = true; // True while user data is loading
  @state() private _error: string | null = null; // Holds any error message to display
  @state() private _successMessage: string | null = null; // Holds success message on update

  // Reactive properties for each form field, initialized to default values
  @state() private name: string = "";
  @state() private email: string = "";
  @state() private password: string = "";
  @state() private gender: string = "Man";
  @state() private Dateofbirth: string = "";
  @state() private street: string = "";
  @state() private houseNumber: string = "";
  @state() private country: string = "";

  // Instance of UserService to fetch and update user data
  private _userService: UserService = new UserService();

  // Called when component is added to the DOM; loads user data by calling `_fetchUserInfo()`
  public async connectedCallback(): Promise<void> {
    super.connectedCallback();
    await this._fetchUserInfo();
  }

  // Fetches user information from UserService and updates the component state
  private async _fetchUserInfo(): Promise<void> {
    this._loading = true; // Sets loading state to true while data is loading
    this._successMessage = null; // Clears any previous success messages

    try {
      // Calls service to retrieve user information
      const userInfo: UserData | undefined = await this._userService.getUserInfo();
      
      if (userInfo) {
        this._userData = userInfo; // Sets fetched data
        // Initializes form fields with user data
        this.name = userInfo.username || "";
        this.email = userInfo.email || "";
        this.gender = userInfo.gender || "Man";
        this.Dateofbirth = userInfo.Dateofbirth || "";
        this.street = userInfo.street || "";
        this.houseNumber = userInfo.houseNumber || "";
        this.country = userInfo.country || "";
      } else {
        // Error if no data is returned (user not logged in)
        this._error = "Log in before you go here.";
      }
    } catch (err) {
      this._error = "Error fetching user data."; // Error if data retrieval fails
    } finally {
      this._loading = false; // Ends loading state once data retrieval completes
    }
  }

  // Handles form submission, updating user information via UserService
  private async _submitForm(e: Event): Promise<void> {
    e.preventDefault(); // Prevents default form submission behavior

    // Constructs formData object with form properties
    const formData: {
      name: string;
      email: string;
      password: string;
      gender: string;
      Dateofbirth: string;
      street: string;
      houseNumber: string;
      country: string;
    } = {
      name: this.name,
      email: this.email,
      password: this.password,
      gender: this.gender,
      Dateofbirth: this.Dateofbirth,
      street: this.street,
      houseNumber: this.houseNumber,
      country: this.country,
    };

    try {
      // Calls updateUserInfo service and checks success
      const success: boolean = await this._userService.updateUserInfo(formData);
      if (success) {
        this._successMessage = "User info updated successfully!"; // Success message
        this._error = null; // Clears any error messages
        await this._fetchUserInfo(); // Refreshes user data after successful update
      } else {
        this._successMessage = null;
        this._error = "Failed to update user info."; // Error if update fails
      }
    } catch (err) {
      this._successMessage = null;
      this._error = "An error occurred while updating."; // Error if update process fails
    }
  }

  // Handles input changes and updates respective property with input's value
  private _handleInputChange(e: Event): void {
    const target: HTMLInputElement | HTMLSelectElement = e.target as HTMLInputElement | HTMLSelectElement;
    this[target.id as keyof this] = target.value; // Updates component property matching the input's ID
  }

  // Renders the component's HTML template, including loading, form, and messages
  protected render(): TemplateResult {
    // Show loading message if data is still loading
    if (this._loading) {
      return html`<p>Loading.... patience please</p>`;
    }

    // Display error message if there's an error
    if (this._error) {
      return html`<p class="error-message">${this._error}</p>`;
    }

    // Display message if no user data is available
    if (!this._userData) {
      return html`<p>No data available.</p>`;
    }

    return html`
      <form class="form" @submit=${this._submitForm}>
        <div>
          <label for="name">Username:</label>
          <input
            type="text"
            id="name"
            .value=${this.name} 
            @input=${this._handleInputChange as (e: InputEvent) => void} 
          />
        </div>

        <div>
          <label for="email">Email:</label>
          <input
            type="email"
            id="email"
            .value=${this.email} 
            @input=${this._handleInputChange as (e: InputEvent) => void}
          />
        </div>

        <div>
          <label for="password">New Password</label>
          <input
            type="password"
            id="password"
            placeholder="Password (optional)"
            @input=${this._handleInputChange as (e: InputEvent) => void} 
          />
        </div>

        <div>
          <label for="gender">Gender:</label>
          <select
            id="gender"
            .value=${this.gender} 
            @change=${this._handleInputChange as (e: Event) => void}
          >
            <option value="Man" ?selected=${this.gender === "Man"}>Man</option>
            <option value="Vrouw" ?selected=${this.gender === "Vrouw"}>Woman</option>
            <option
              value="Zeg ik liever niet"
              ?selected=${this.gender === "Zeg ik liever niet"}
            >
              Prefer not to say
            </option>
          </select>
        </div>

        <div>
          <label for="dateofBirth">Date of Birth:</label>
          <input
            type="date"
            id="dateofBirth"
            .value=${this.Dateofbirth} 
            @input=${this._handleInputChange as (e: InputEvent) => void}
          />
        </div>

        <div>
          <label for="street">Street:</label>
          <input
            type="text"
            id="street"
            .value=${this.street} 
            @input=${this._handleInputChange as (e: InputEvent) => void}
          />
        </div>

        <div>
          <label for="housenumber">House Number:</label>
          <input
            type="text"
            id="housenumber"
            .value=${this.houseNumber} 
            @input=${this._handleInputChange as (e: InputEvent) => void}
          />
        </div>

        <div>
          <label for="country">Country:</label>
          <input
            type="text"
            id="country"
            .value=${this.country} 
            @input=${this._handleInputChange as (e: InputEvent) => void}
          />
        </div>

        <button type="submit">Update Information</button> <!-- Button to submit form and trigger update -->
      </form>

      ${this._successMessage
        ? html`<p class="success-message">${this._successMessage}</p>` /* Shows success message if update succeeded */
        : ""}
      ${this._error
        ? html`<p class="error-message">${this._error}</p>` /* Shows error message if there's an error */
        : ""}
    `;
  }
}
