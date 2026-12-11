const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
};

const commentSchema = new mongoose.Schema(
  { comment: { type: String, required: true } },
  { toJSON }
);

const postSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    content: { type: String, required: true },
    comments: [commentSchema],
  },
  { toJSON }
);

const Post = mongoose.model("Post", postSchema);
const validId = (id) => mongoose.isValidObjectId(id);

app.post("/posts", async (req, res) => {
  try {
    const { name, content } = req.body || {};
    if (!name || !content) {
      return res.status(400).json({ error: "name and content are required" });
    }
    const post = await Post.create({ name, content });
    res.status(201).json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.get("/posts", async (req, res) => {
  try {
    res.json(await Post.find());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.get("/posts/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "post not found" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "post not found" });
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.put("/posts/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "post not found" });
    const { name, content } = req.body || {};
    const update = {};
    if (name !== undefined) update.name = name;
    if (content !== undefined) update.content = content;
    const post = await Post.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!post) return res.status(404).json({ error: "post not found" });
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.delete("/posts/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "post not found" });
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ error: "post not found" });
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.post("/posts/:id/comments", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "post not found" });
    const { comment } = req.body || {};
    if (!comment) return res.status(400).json({ error: "comment is required" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "post not found" });
    post.comments.push({ comment });
    await post.save();
    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

app.get("/posts/:id/comments", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "post not found" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "post not found" });
    res.json(post.comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error("MONGODB_URI is not set in server/.env");
  process.exit(1);
}

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => console.log("Server running on http://localhost:3000"));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });