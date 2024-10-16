import { Address } from "./Address";
import { CartItem } from "./CartItem";
import { Order } from "./Order";

export enum AuthorizationLevel {
    USER = "user",
    EMPLOYEE = "employee",
    ADMIN = "admin",
}

export type UserData = {
    gender: any;
    dateofBirth: any;
    user_id: number;
    Username: string;
    name?: string;
    username: string;
    email: string;
    password: string;
    street: string;
    birthday?: Date;
    housenumber: string;
    country: string;
    orders?: Order[];
    authorizationLevel?: AuthorizationLevel;
    cart?: CartItem[];
};
