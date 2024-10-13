export interface OrderItem {
    item_id: number; // Voeg dit veld toe
    id: string;
    name: string;
    description: string;
    price: number;
    imageURLs: string[];
    type: string;
    thumbnail_url: string; // Voeg deze regel toe voor de thumbnail
}
