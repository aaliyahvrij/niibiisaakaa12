export type GameItem = {
    id: number;
    name: string;
    description?: string;
    price: number;
    imageURLs?: string[];
    type: "game";
};
