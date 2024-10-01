import { CartItem } from "./CartItem";
import { Order } from "./Order";

export enum AuthorizationLevel {
    USER = "user",
    EMPLOYEE = "employee",
    ADMIN = "admin",
}

export type UserData = {
    user_id: number;
    id: number;
    email: string;
    password: string;
    username: string;
    street: string;
    birthday: Date;
    housenumber: string;
    country: string;
    orders?: Order[];
    authorizationLevel?: AuthorizationLevel;
    cart?: CartItem[];
};
