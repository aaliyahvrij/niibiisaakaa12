import express, { Express } from "express";
import { config } from "dotenv";
import cors from "cors";
import { router } from "./routes";
import { api } from "@hboictcloud/api";

export const app: Express = express();

api.configure({
    url: "https://api.hbo-ict.cloud",
    apiKey: "pb1seh4e2425_niibiisaakaa12.K0NwbkkoqqM9UO7j",
    database: "pb1seh4e2425_niibiisaakaa12_live",
    environment: "live"
});

config();
config({ path: ".env.local", override: true });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));  // Voor URL-encoded data (bijv. formulieren).
app.use("/api", router);

const port: number = (process.env.PORT || 8080) as number;

app.listen(port, () => {
    console.log(`API is running on http://localhost:${port}`);
});

export default app;
