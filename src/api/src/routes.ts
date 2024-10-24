/* eslint-disable @typescript-eslint/no-misused-promises */
import { Router } from "express";
import { handleTokenBasedAuthentication } from "./middlewares/authenticationMiddleware";
import { UserController } from "./controllers/UserController";
import { OrderItemController } from "./controllers/OrderItemController";
import asyncHandler from "express-async-handler";
import { ProductController } from "./controllers/ProductController";
//import { ProductController } from "./controllers/ProductController";
export const router: Router = Router();

const userController: UserController = new UserController();
const orderItemController: OrderItemController = new OrderItemController();

const productController: ProductController = new ProductController();

router.get("/", (_, res) => {
    res.send("API is up and running!");
});

router.get("/users/info", handleTokenBasedAuthentication, (req, res) => userController.getUserInfo(req, res));
router.put("/users/info", handleTokenBasedAuthentication, (req, res) =>
    userController.updateUserInfo(req, res)
);

router.get("/nederland/:dorp/:straat", (req, res) => {
    const { dorp, straat } = req.params;
    res.json({ message: `Hello, ${dorp} ${straat}!` });
});

router.get("/orderItemById/:id", orderItemController.getProductById);
router.get("/gameGenreById/:id", orderItemController.getGameGenreById);

router.get("/getRating/:id", orderItemController.getRating);


router.post("/users/register", (req, res) => userController.register(req, res));
router.post("/users/login", (req, res) => userController.login(req, res));

router.get("/orderItems", orderItemController.getAll);

// NOTE: productController
router.get("/GetRandomGames", asyncHandler((req, res) => 
    productController.GetRandomGames(req, res))
);
router.get("/getMerchTypes", asyncHandler((req, res) =>
    productController.getMerchTypes(req,res))
);

router.get("/GetRandomMerch", asyncHandler((req,res) =>
    productController.GetRandomMerchandise(req, res))
);
//NOTE: orderItemConroller
router.get(
    "/orderitems",
    asyncHandler(async (req, res) => orderItemController.getAllItems(req, res))
);

router.get(
    "/merchItems",
    asyncHandler(async (req, res) => orderItemController.getMerchItems(req, res))
);

// This route will respond with all game items when requested
router.get(
    "/gameitems", // Endpoint to fetch game items

    // Call the 'getAllGameItems' method from the 'orderItemController'
    // to fetch all game items from the backend
    asyncHandler(async (req, res) => orderItemController.getAllGameItems(req, res))
); // Get all game items)

//NOTE: removeOrderToCart
router.delete(
    "/cart/remove",
    asyncHandler(async (req, res) => orderItemController.removeOrderItemToCart(req, res))
);

router.post("/placeRating", (req, res) => orderItemController.placeRating(req, res));

// NOTE: Everything after this point only works with a valid JWT token!
router.use(handleTokenBasedAuthentication);

router.post(
    "/cart/add",
    asyncHandler(async (req, res) => orderItemController.addItemToCart(req, res))
);

//NOTE: removeOrderToCart
router.delete(
    "/cart/remove",
    asyncHandler(async (req, res) => orderItemController.removeOrderItemToCart(req, res))
);

router.post(
    "/cart/add",
    asyncHandler(async (req, res) => orderItemController.addItemToCart(req, res))
);
router.get(
    "/api/shipping",
    asyncHandler(async (req, res) => orderItemController.getShippingAddress(req, res))
);

router.put(
    "/cart/item",
    asyncHandler(async (req, res) => orderItemController.updateCartItemQuantity(req, res))
);

router.post(
    "/api/purchase",
    asyncHandler(async (req, res) => orderItemController.handlePurchase(req, res))
);

router.get(
    "/api/cart",
    asyncHandler(async (req, res) => orderItemController.getCartItem(req, res))
);

router.get("/users/logout", (req, res) => userController.logout(req, res));
router.get("/users/hello", (req, res) => userController.hello(req, res));
router.post("/users/cart/:id", (req, res) => userController.addOrderItemToCart(req, res));
