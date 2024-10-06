import { Router } from "express";

import { handleTokenBasedAuthentication } from "./middlewares/authenticationMiddleware";
import { UserController } from "./controllers/UserController";
import { OrderItemController } from "./controllers/OrderItemController";
import asyncHandler from "express-async-handler";

export const router: Router = Router();


const userController: UserController = new UserController();
const orderItemController: OrderItemController = new OrderItemController();


router.get("/", (_, res) => {
    res.send("Hello, this is a simple webshop API.");
});

router.get("/users/info", handleTokenBasedAuthentication, (req, res) => userController.getUserInfo(req, res));
router.put("/users/info", handleTokenBasedAuthentication, (req, res) => userController.updateUserInfo(req, res));

router.post("/users/register", (req, res) => userController.register(req, res));

router.post("/users/login", (req, res) => userController.login(req, res));

//NOTE: orderItemConroller
router.get(
    "/orderitems",
    asyncHandler(async (req, res) => orderItemController.getAllOrderItems(req, res))
);
//router.get("/orderItems", orderItemController.getAll);

router.put("/cart/:userId/item", (req, res, next) => {
    orderItemController.updateShoppingCart(req, res).catch(next);
});


//NOTE: addOrderToCart
router.post(
    "/cart/add",
    asyncHandler(async (req, res) => orderItemController.addOrderItemToCart(req, res))
);

//NOTE: removeOrderToCart
router.delete(
    "/cart/remove",
    asyncHandler(async (req, res) => orderItemController.removeOrderItemToCart(req, res))
);


router.use(handleTokenBasedAuthentication);



//router.post("/cart/add", (req, res, next) => {
//    orderItemController.addOrderItemToCart(req, res).catch(next);
//});

router.get("/users/logout", (req, res) => userController.logout(req, res));
router.get("/users/hello", (req, res) => userController.hello(req, res));
router.post("/users/cart/:id", (req, res) => userController.addOrderItemToCart(req, res));

