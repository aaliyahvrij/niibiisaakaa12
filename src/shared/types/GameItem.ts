export type GameItem = {
    item_id: number;
    name: string;
    description?: string;
    price: number;
    imageURLs?: string[];
    type: "game";
};
