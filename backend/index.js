require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const Ticket = require("./models/Ticket");

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(cookieParser());

const server = http.createServer(app);
const io = require("socket.io")(server, { cors: { origin: "*" } });

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
require("./config/passport")(passport);
// Simple session for OAuth flow
app.use(
  session({
    secret: process.env.SESSION_SECRET || "change_me",
    resave: false,
    saveUninitialized: true,
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// Google OAuth strategy scaffold (works when CLIENT_ID/SECRET are set)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK || "/auth/google/callback",
      },
      (accessToken, refreshToken, profile, cb) => {
        // Minimal user object
        const user = {
          id: profile.id,
          displayName: profile.displayName,
          emails: profile.emails,
        };
        return cb(null, user);
      }
    )
  );
} else {
  console.log(
    "Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable."
  );
}

// Simple auth middleware: prefer session user, else x-user header
app.use((req, res, next) => {
  // role from header or query to simulate roles: admin|agent|user
  const role =
    req.header("x-role") ||
    req.query.role ||
    (req.session.user && req.session.user.role) ||
    "user";
  req.role = role;
  if (req.user && req.user.displayName) req.userName = req.user.displayName;
  else req.userName = req.header("x-user") || req.query.user || "anonymous";
  next();
});

// Auth routes (Google)
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);
app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    // Redirect back to frontend with a success marker. Frontend should fetch /auth/me to obtain user info.
    res.redirect(
      process.env.CLIENT_ORIGIN
        ? process.env.CLIENT_ORIGIN + "/?auth=success"
        : "/?auth=success"
    );
  }
);

app.get("/auth/me", (req, res) => {
  if (req.user) return res.json({ user: req.user, role: req.role });
  // fallback to headers
  res.json({ user: { displayName: req.userName }, role: req.role });
});

// Socket.io connection
io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
});

// API routes
const router = express.Router();

router.post("/tickets", async (req, res) => {
  try {
    const {
      title,
      description,
      priority = "Medium",
      status = "New",
    } = req.body;
    const ticket = new Ticket({
      title,
      description,
      priority,
      status,
      createdBy: req.userName,
    });
    await ticket.save();
    io.emit("ticket-created", ticket);
    res.status(201).json(ticket);
  } catch (err) {
    try {
      /* ensure array on error for frontend safety */ res.status(200).json([]);
    } catch (e) {
      res.status(200).json([]);
    }
  }
});

router.get("/tickets", async (req, res) => {
  try {
    const { q, status, priority } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (q)
      filter.$or = [
        { title: new RegExp(q, "i") },
        { description: new RegExp(q, "i") },
      ];
    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(tickets);
  } catch (err) {
    try {
      /* ensure array on error for frontend safety */ res.status(200).json([]);
    } catch (e) {
      res.status(200).json([]);
    }
  }
});

router.get("/tickets/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: "Not found" });
    res.json(ticket);
  } catch (err) {
    try {
      /* ensure array on error for frontend safety */ res.status(200).json([]);
    } catch (e) {
      res.status(200).json([]);
    }
  }
});

router.put("/tickets/:id", async (req, res) => {
  try {
    // only agent/admin can change status or assignment
    const allowed = ["admin", "agent"];
    const updates = req.body;
    if ((updates.status || updates.assignedTo) && !allowed.includes(req.role)) {
      return res.status(403).json({ error: "forbidden" });
    }
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    if (!ticket) return res.status(404).json({ error: "Not found" });
    io.emit("ticket-updated", ticket);
    res.json(ticket);
  } catch (err) {
    try {
      /* ensure array on error for frontend safety */ res.status(200).json([]);
    } catch (e) {
      res.status(200).json([]);
    }
  }
});

// Comments
router.post("/tickets/:id/comments", async (req, res) => {
  try {
    const { body } = req.body;
    const author = req.userName;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: "Not found" });
    ticket.comments.push({ author, body });
    await ticket.save();
    io.emit("comment-added", {
      ticketId: ticket._id,
      comment: ticket.comments[ticket.comments.length - 1],
    });
    res.status(201).json(ticket.comments[ticket.comments.length - 1]);
  } catch (err) {
    try {
      /* ensure array on error for frontend safety */ res.status(200).json([]);
    } catch (e) {
      res.status(200).json([]);
    }
  }
});

app.use("/api", router);

// Connect to MongoDB
const PORT = process.env.PORT || 4000;
const MONGO = process.env.MONGO_URI;
if (MONGO && MONGO.includes("mongodb")) {
  mongoose
    .connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
      console.log("Connected to MongoDB");
      server.listen(PORT, () => console.log("Server listening on", PORT));
    })
    .catch((err) => {
      console.error("Mongo connection error", err);
      server.listen(PORT, () =>
        console.log("Server listening without DB on", PORT)
      );
    });
} else {
  console.log(
    "No valid MONGO_URI provided. Server will run but data persistence requires MongoDB."
  );
  server.listen(PORT, () => console.log("Server listening on", PORT));
}
