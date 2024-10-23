/* eslint-disable @typescript-eslint/no-misused-promises */
import { Router } from "express";
import { handleTokenBasedAuthentication } from "./middlewares/authenticationMiddleware";
import { UserController } from "./controllers/UserController";
import { OrderItemController } from "./controllers/OrderItemController";
import asyncHandler from "express-async-handler";
import { ProductController } from "./controllers/ProductController";


export const router: Router = Router();

const userController: UserController = new UserController();
const orderItemController: OrderItemController = new OrderItemController();
const productController: ProductController = new ProductController();

router.get("/", (_, res) => {
    res.send("API is up and running!");
});

router.get("/greetUser/:Username/:UserLastname", (req,res) => {

    const {Username} = req.params;
    const {UserLastname}= req.params;
    res.json({ message: `Hello, ${Username}${UserLastname}! welkom on the lucastars site` });

});


router.get("/users/info", handleTokenBasedAuthentication, (req, res) => userController.getUserInfo(req, res));
router.put("/users/info", handleTokenBasedAuthentication, (req, res) =>
    userController.updateUserInfo(req, res)
);

router.get("/orderItemById/:id", orderItemController.getProductById);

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


//NOTE: orderItemConroller
router.get(
    "/orderitems",
    asyncHandler(async (req, res) => orderItemController.getAllItems(req, res))
);

router.get(
    "/merchItems",
    asyncHandler(async (req, res) => orderItemController.getMerchItems(req, res))
);

router.get(
    "/gameitems",
    asyncHandler(async (req, res) => orderItemController.getAllGameItems(req, res))
); // Get all game items)
router.put(
    "/cart/:userId/item",
    asyncHandler(async (req, res) => orderItemController.updateShoppingCart(req, res))
);

//NOTE: removeOrderToCart
router.delete(
    "/cart/remove",
    asyncHandler(async (req, res) => orderItemController.removeOrderItemToCart(req, res))
);

// NOTE: Everything after this point only works with a valid JWT token!
router.use(handleTokenBasedAuthentication);

// router.post(
//     "/cart/add",
//     asyncHandler(async (req, res) => orderItemController.addOrderItemToCart(req, res))
// );

router.post(
    "/cart/add",
    asyncHandler(async (req, res) => orderItemController.addItemToCart(req, res))
);

router.get("/users/logout", (req, res) => userController.logout(req, res));
router.get("/users/hello", (req, res) => userController.hello(req, res));
router.post("/users/cart/:id", (req, res) => userController.addOrderItemToCart(req, res));
