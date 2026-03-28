const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 5e6,
});

app.use(express.static(path.join(__dirname, "public")));

// ─── Game State ───
let game = {
  status: "idle",        // idle | live | revealed
  questionNum: 0,
  image: null,
  winner: null,
  winnerAnswer: null,
  points: 1,
  adminId: null,         // socket id of Game Master
};

let players = {};
let answers = [];

function getPlayerList() {
  return Object.entries(players).map(([id, p]) => ({
    id, name: p.name, score: p.score,
  }));
}

function broadcast() {
  const base = {
    game: { ...game, image: !!game.image },
    players: getPlayerList(),
    answers,
  };
  for (const [sid, sock] of io.sockets.sockets) {
    sock.emit("state", { ...base, isAdmin: sid === game.adminId });
  }
}

function isAdmin(socket) {
  return socket.id === game.adminId;
}

io.on("connection", (socket) => {
  console.log(`+ connected: ${socket.id}`);

  socket.emit("state", {
    game: { ...game, image: !!game.image },
    players: getPlayerList(),
    answers,
    isAdmin: socket.id === game.adminId,
  });

  if (game.image && game.status !== "idle") {
    socket.emit("image", game.image);
  }

  // ── Join ──
  socket.on("join", (name, cb) => {
    if (!name || typeof name !== "string") return;
    const clean = name.trim().slice(0, 20);
    if (!clean) return;
    const dup = Object.values(players).find(p => p.name.toLowerCase() === clean.toLowerCase());
    if (dup) { if (cb) cb({ error: "Ce pseudo est déjà pris" }); return; }
    players[socket.id] = { name: clean, score: 0 };
    console.log(`  joined: ${clean}`);
    if (cb) cb({ ok: true, id: socket.id });
    broadcast();
  });

  // ── New question ──
  socket.on("newQuestion", ({ image, points }) => {
    if (!image || typeof image !== "string") return;
    if (!players[socket.id]) return;

    // First dropper becomes admin, or current admin stays
    if (!game.adminId || !players[game.adminId]) {
      game.adminId = socket.id;
      console.log(`  new admin: ${players[socket.id].name}`);
    }

    if (!isAdmin(socket)) {
      socket.emit("toast", { msg: "Seul le Game Master peut poser des questions", type: "err" });
      return;
    }

    const pts = Math.max(1, Math.min(1000, parseInt(points) || 10));
    game.image = image;
    game.status = "live";
    game.questionNum++;
    game.winner = null;
    game.winnerAnswer = null;
    game.points = pts;
    answers = [];
    io.emit("image", image);
    broadcast();
    console.log(`  question #${game.questionNum} (${pts} pts)`);
  });

  // ── Claim admin ──
  socket.on("claimAdmin", () => {
    if (!players[socket.id]) return;
    game.adminId = socket.id;
    console.log(`  admin claimed by: ${players[socket.id].name}`);
    broadcast();
  });

  // ── Answer ──
  socket.on("answer", (text) => {
    if (!text || typeof text !== "string") return;
    if (game.status !== "live") return;
    if (!players[socket.id]) return;
    answers.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      pid: socket.id,
      name: players[socket.id].name,
      text: text.trim().slice(0, 200),
      t: Date.now(),
    });
    broadcast();
  });

  // ── Validate (admin only) ──
  socket.on("validate", ({ pid, name, text }) => {
    if (!isAdmin(socket)) return;
    if (game.status !== "live") return;
    if (players[pid]) players[pid].score += game.points;
    game.status = "revealed";
    game.winner = name;
    game.winnerAnswer = text;
    broadcast();
    console.log(`  winner: ${name} → "${text}" (+${game.points} pts)`);
  });

  // ── Clear (admin only) ──
  socket.on("clear", () => {
    if (!isAdmin(socket)) return;
    game.status = "idle"; game.image = null;
    game.winner = null; game.winnerAnswer = null;
    game.points = 10; answers = [];
    io.emit("image", null);
    broadcast();
  });

  // ── Reset (admin only) ──
  socket.on("reset", () => {
    if (!isAdmin(socket)) return;
    game = { status:"idle", questionNum:0, image:null, winner:null, winnerAnswer:null, points:1, adminId:null };
    players = {}; answers = [];
    io.emit("image", null);
    io.emit("kicked");
    broadcast();
    console.log("  RESET ALL");
  });

  // ── Disconnect ──
  socket.on("disconnect", () => {
    const p = players[socket.id];
    if (p) console.log(`  left: ${p.name}`);
    delete players[socket.id];
    if (socket.id === game.adminId) {
      game.adminId = null;
      console.log("  admin left — role available");
    }
    broadcast();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🎯 QuizBlitz running on http://localhost:${PORT}\n`);
});
