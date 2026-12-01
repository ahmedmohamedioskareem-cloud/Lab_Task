const express = require("express");
const app = express();
app.use(express.json());

// Allow the Vite frontend (different origin) to call this API
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ---------- In-memory storage ----------
const posts = [];
let nextPostId = 1;
let nextCommentId = 1;

const findPost = (id) => posts.find((p) => p.id === Number(id));

// ---------- Posts ----------
// POST /posts  body: { "name": "...", "content": "..." }
app.post("/posts", (req, res) => {
  const { name, content } = req.body;
  if (!name || !content) {
    return res.status(400).json({ error: "name and content are required" });
  }
  const post = { id: nextPostId++, name, content, comments: [] };
  console.log(`Adding this new post ${JSON.stringify(post)}`);
  posts.push(post);
  res.status(201).json(post);
});

// GET /posts
app.get("/posts", (req, res) => {
  res.json(posts);
});

// GET /posts/:id
app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });
  res.json(post);
});

// PUT /posts/:id  body: { "name": "...", "content": "..." }
app.put("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });

  const { name, content } = req.body;
  if (name !== undefined) post.name = name;
  if (content !== undefined) post.content = content;
  res.json(post);
});

// DELETE /posts/:id
app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "post not found" });
  posts.splice(index, 1);
  res.status(204).end();
});

// ---------- Comments ----------
// POST /posts/:id/comments  body: { "comment": "..." }
app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });

  const { comment } = req.body;
  if (!comment) return res.status(400).json({ error: "comment is required" });

  const newComment = { id: nextCommentId++, comment };
  post.comments.push(newComment);
  res.status(201).json(newComment);
});

// GET /posts/:id/comments
app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });
  res.json(post.comments);
});

// ---------- Start ----------
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
