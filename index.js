const express = require("express");
const { MongoClient } = require("mongodb");

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || "lanntify";

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI environment variable.");
  process.exit(1);
}

const app = express();
app.use(express.json());

const client = new MongoClient(MONGODB_URI);
let songs;

async function start() {
  await client.connect();
  songs = client.db(DB_NAME).collection("popular_songs");
  await songs.createIndex({ playCount: -1 });
  app.listen(PORT, () => console.log(`Lanntify backend listening on ${PORT}`));
}

// Health check
app.get("/", (_req, res) => res.json({ ok: true, service: "lanntify-backend" }));

// Top played songs (global)
app.get("/api/popular", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const docs = await songs
      .find({}, { projection: { _id: 1, title: 1, artist: 1, coverUrl: 1, playCount: 1 } })
      .sort({ playCount: -1 })
      .limit(limit)
      .toArray();
    res.json(docs.map((d) => ({ id: d._id, title: d.title, artist: d.artist, coverUrl: d.coverUrl, playCount: d.playCount })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed_to_fetch" });
  }
});

// Record a play -> upsert + increment playCount
app.post("/api/played", async (req, res) => {
  try {
    const { title, artist, coverUrl } = req.body || {};
    if (!title || !artist) {
      return res.status(400).json({ error: "title_and_artist_required" });
    }
    const id = `${title}-${artist}`;
    const result = await songs.findOneAndUpdate(
      { _id: id },
      {
        $inc: { playCount: 1 },
        $set: { title, artist, coverUrl: coverUrl || "" },
      },
      { upsert: true, returnDocument: "after" }
    );
    const d = result.value || result;
    res.json({ id: d._id, title: d.title, artist: d.artist, coverUrl: d.coverUrl, playCount: d.playCount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed_to_record" });
  }
});

start().catch((e) => {
  console.error("Startup failed:", e);
  process.exit(1);
});
