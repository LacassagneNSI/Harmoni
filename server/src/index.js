import express from "express";
import cors from "cors";
import pg from "pg";
import { createServer } from "http";
import { Server } from "socket.io";

const { Pool } = pg;

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || "db",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "chat",
  password: process.env.DB_PASSWORD || "chat",
  database: process.env.DB_NAME || "chat"
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

app.get("/messages", async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, author, content, created_at FROM messages ORDER BY id ASC LIMIT 100"
  );
  res.json(rows);
});

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

io.on("connection", async (socket) => {
  // Envoie l’historique au nouveau client
  const { rows } = await pool.query(
    "SELECT id, author, content, created_at FROM messages ORDER BY id ASC LIMIT 100"
  );
  socket.emit("history", rows);

  // Réception message
  socket.on("newMessage", async ({ author, content }) => {
    if (!author || !content) return;

    const { rows: inserted } = await pool.query(
      "INSERT INTO messages(author, content) VALUES($1, $2) RETURNING id, author, content, created_at",
      [author, content]
    );

    io.emit("message", inserted[0]); // broadcast à tous
  });
});

const port = Number(process.env.PORT || 3000);

init()
  .then(() => {
    httpServer.listen(port, () => console.log(`API+WS listening on :${port}`));
  })
  .catch((err) => {
    console.error("Init failed:", err);
    process.exit(1);
  });
