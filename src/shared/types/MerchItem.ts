export type MerchItem = {
    item_id: number;
    name: string;
    description?: string;
    price: number;
    imageURLs?: string[];
    type: "merch";
    category: "hoodie" | "mug" | "t-shirt";
};
