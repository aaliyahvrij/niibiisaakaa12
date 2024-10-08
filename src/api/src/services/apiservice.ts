// src/services/apiService.ts
import { api } from "@hboictcloud/api";

// Configureer de API
api.configure({
    url: "https://api.hbo-ict.cloud",
    apiKey: "pb1seh4e2425_niibiisaakaa12.K0NwbkkoqqM9UO7j",
    database: "pb1seh4e2425_niibiisaakaa12_live",
    environment: "live"
});

export default api;