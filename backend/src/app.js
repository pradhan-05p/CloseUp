import express from "express";
import cors from "cors"
import mongoose from "mongoose";
import userRoutes from "./routes/users.route.js"
import dotenv from "dotenv";
dotenv.config();

import { createServer } from "node:http";

import { connectToSocket } from "./controllers/socketManager.js";


const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port", (process.env.PORT || 8000));
app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

app.use("/api/v1/users", userRoutes);




app.get("/home", (req, res) => {
    return res.json({ "hello": "World" });
})
const start = async () => {
    const connectionDb = await mongoose.connect(process.env.MONGO_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    console.log(`MONGO HOST CONNECTED : ${connectionDb.connection.host}`);
    server.listen(app.get("port"), () => {
        console.log(`LISTENING ON PORT 8000`);
    })
}
start();