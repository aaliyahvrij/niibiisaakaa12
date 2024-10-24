/**
 * This file represents a database with two tables: User and OrderItem.
 * 
 * It should be noted that this fake database does not directly translate to an actual relational database.
 */
import { OrderItem, UserData } from "@shared/types";

/**
 * User table
 */
export const users: UserData[] = [
    {
        user_id: 1,
        email: "test@test.nl",
        username: "test",
        password: "$2b$10$GCObbpQrqu1kuaKex6aW8e4SnmC6w8ykffdvLStHNCFq8QECGMzBW",
        gender: undefined,
        dateofBirth: undefined,
        street: "",
        birthday: undefined,
        housenumber: "",
        country: "",
        Username: ""
    },
];

/**
 * Order item table
 */
/**
 * Order item table
 */
export const orderItems: OrderItem[] = [
    {
        item_id: 1,
        name: "Item 1",
        description: "Description 1",
        price: 10,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 2,
        name: "Item 2",
        description: "Description 2",
        price: 20,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 3,
        name: "Item 3",
        description: "Description 3",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 4,
        name: "Item 4",
        description: "Description 4",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 5,
        name: "Item 5",
        description: "Description 5",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 6,
        name: "Item 6",
        description: "Description 6",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 7,
        name: "Item 7",
        description: "Description 7",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 8,
        name: "Item 8",
        description: "Description 8",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 9,
        name: "Item 9",
        description: "Description 9",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 10,
        name: "Item 10",
        description: "Description 10",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 11,
        name: "Item 11",
        description: "Description 11",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
    {
        item_id: 12,
        name: "Item 12",
        description: "Description 12",
        price: 30,
        imageURLs: ["https://via.placeholder.com/150"],
        id: "",
        type: "",
        thumbnail_url: ""
    },
];
