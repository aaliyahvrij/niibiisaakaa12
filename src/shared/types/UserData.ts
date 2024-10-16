import { CartItem } from "./CartItem";
import { Order } from "./Order";

export enum AuthorizationLevel {
    USER = "user",
    EMPLOYEE = "employee",
    ADMIN = "admin",
}

export type UserData = {
    gender: any;
    Dateofbirth: any;
    user_id: number;
    name?: string;
    id: number;
    username: string;
    email: string;
    password: string;
    street: string;
    birthday?: Date;
    houseNumber: string;
    country: string;
    orders?: Order[];
    authorizationLevel?: AuthorizationLevel;
    cart?: CartItem[];
};
