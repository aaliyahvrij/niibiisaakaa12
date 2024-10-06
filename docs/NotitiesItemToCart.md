# our item to cart documentation

---

## _17/09/2024:_

-   We split the types: OrderItem into GameItem and MerchItem

### Initial workplan for tommorow(18/09/2024)

-   We need to either make or fix a controller with database queries to:

1.  Show items on the GamePage and MerchPage
2.  Items need to be added to the cart.
3.  Items should show on the CartPage.

    **Optional/Extra**

4.  Alter the amount of items on the cartPage.
5.  Alter in what row or what is shown on the merchPage based on category.
6.  Alter in what row or what is shown on the gamePage based on tags.

-   We need to put the right CRUD in routes.ts based on the controller!

---

## _18/09/2024:_

### Notes today

CRUD in express:

| CRUD   | EXPRESS |
| ------ | :-----: |
| Create |  Post   |
| Read   |   Get   |
| Update |   Put   |
| Delete | Delete  |

What we have to do now is:

_These are not set because we have no idea what the database exactly looks like right now. So we are making this plan based on what we assume of what we need to do._

1. POST orderItems to shoppingCart. **[Salina]**
2. GET all set orderItems(game/merch) from the database to display on the two pages. **[Aaliyah]**
3. GET orders based on customer in their cart.
4. PUT on shoppingCart. **[Stephanie]**
5. GET specific query to show different items based on either category or tags.
6. DELETE items from shoppingCart. **[Salina]**

### The plan for tommorow

-   we're getting feedback on the endpoints we made and based on that we will change and or continue writing the rest of the endpoints.
