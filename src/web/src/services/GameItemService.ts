import { GameItem } from "@shared/types/GameItem";

export class GameItemService {
 
 
 /**
     * Get all game items from the backend
     *
     * @returns A list of all game items when successful, otherwise `undefined`.
     */
 public async getAllGames(): Promise<GameItem[] | undefined> {
    const response: Response = await fetch(`${viteConfiguration.API_URL}gameitems`, {
        method: "get",
    });

    if (!response.ok) {
        console.error(response);

        return undefined;
    }

    return (await response.json()) as GameItem[];
}



public async getGamesByGenreAndPrice(genre: string, priceValue:number): Promise<GameItem[]> {
    const response: Response = await fetch(`${viteConfiguration.API_URL}gameitems?genre=${genre}&priceValue=${priceValue}`, {
        method: "get",
    });

    if (!response.ok) {
        console.error("Failed to fetch games:", response.statusText);
        return []; // Retourneer een lege array als er een fout is
    }

    return (await response.json()) as GameItem[];
}
}
