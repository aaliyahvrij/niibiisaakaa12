import { CartItem } from "./CartItem";
import { Order } from "./Order";

export enum AuthorizationLevel {
    USER = "user",
    EMPLOYEE = "employee",
    ADMIN = "admin",
}

export type UserData = {
    id: number;
    email: string;
    password: string;
    username: string;
    street: string;
    dateofbirth: Date;
    housenumber: string;
    country: string;
    orders?: Order[];
    authorizationLevel?: AuthorizationLevel;
    cart?: CartItem[];
};
