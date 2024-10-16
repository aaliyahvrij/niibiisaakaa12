export interface OrderItem {
    item_id: number; 
    id: number;
    name: string;
    description: string;
    price: number;
    imageURLs: string[];
    type: string;
    thumbnail_url: string; 
    quantity: number;
}
