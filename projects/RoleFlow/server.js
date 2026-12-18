import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import { valid } from "./schema.js";
import { pathToFileURL } from "node:url";
export function createApp(jobs) {
  const app = express();
  app.use(express.json({ limit: "24kb" }));
  app.use("/api", (req, res, next) => {
    if (req.method !== "GET" && !req.is("application/json"))
      return res.sendStatus(415);
    next();
  });
  app.get("/api/jobs", async (req, res) =>
    res.json(await jobs.find({}).sort({ _id: -1 }).toArray()),
  );
  app.post("/api/jobs", async (req, res) => {
    if (!valid(req.body)) return res.sendStatus(400);
    const { insertedId } = await jobs.insertOne(req.body);
    res.status(201).json({ ...req.body, _id: insertedId });
  });
  app.param("id", (req, res, next, id) => {
    if (!/^[a-f0-9]{24}$/i.test(id)) return res.sendStatus(400);
    req.filter = { _id: new ObjectId(id) };
    next();
  });
  app.put("/api/jobs/:id", async (req, res) => {
    if (!valid(req.body)) return res.sendStatus(400);
    const result = await jobs.updateOne(req.filter, { $set: req.body });
    res.sendStatus(result.matchedCount ? 204 : 404);
  });
  app.delete("/api/jobs/:id", async (req, res) => {
    const result = await jobs.deleteOne(req.filter);
    res.sendStatus(result.deletedCount ? 204 : 404);
  });
  app.use(express.static("full"));
  app.use((err, req, res, next) => res.sendStatus(err.status || 500));
  return app;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const client = new MongoClient(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/roleflow",
    { serverSelectionTimeoutMS: 5000 },
  );
  await client.connect();
  const port = Number(process.env.PORT || 4000);
  createApp(client.db().collection("jobs")).listen(port, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + port),
  );
}
