export type GameItem = {
    id: number;       
    name: string;          
    description?: string;  
    price: string;         
    thumbnail_url: string; 
    type: "game"; 
    genre: string[];     
};
