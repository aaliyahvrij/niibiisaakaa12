export type MerchItem = {
    id: number;
    name: string;
    description?: string;
    price: number;
    imageURLs?: string[];
    type: "merch";
    category: "hoodie" | "mug" | "t-shirt";
};
