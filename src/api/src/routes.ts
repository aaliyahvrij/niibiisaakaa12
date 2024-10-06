import { Router } from "express";
import asyncHandler from "express-async-handler";
import { handleTokenBasedAuthentication } from "./middlewares/authenticationMiddleware";
import { UserController } from "./controllers/UserController";
import { OrderItemController } from "./controllers/OrderItemController";


export const router: Router = Router();

const userController: UserController = new UserController();
const orderItemController: OrderItemController = new OrderItemController();

router.get("/", (_, res) => {
    res.send("Hello, this is a simple webshop API.");
});

//NOTE: userContoller
router.post("/users/register", (req, res) => userController.register(req, res));
router.post("/users/login", (req, res) => userController.login(req, res));

//NOTE: orderItemConroller

router.get("/gameitems",  asyncHandler(async  (req, res,) => orderItemController.getAllGameItems(req, res)));  // Get all game items)
router.put("/cart/:userId/item", asyncHandler(async (req, res) => orderItemController.updateShoppingCart(req, res)));



// NOTE: Everything after this point only works with a valid JWT token!
router.use(handleTokenBasedAuthentication);
router.get("/users/logout", (req, res) => userController.logout(req, res));
router.get("/users/hello", (req, res) => userController.hello(req, res));
router.post("/users/cart/:id", (req, res) => userController.addOrderItemToCart(req, res));
