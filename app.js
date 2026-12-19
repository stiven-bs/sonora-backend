const cors = require("cors");
const express = require("express");
const morgan = require("morgan");
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const songRoutes = require("./routes/song.routes");
const playlistRoutes = require("./routes/playlist.routes");
const likedSongRoutes = require("./routes/likedSong.routes");
const bookmarkRoutes = require("./routes/bookmark.routes");
const { notFound, errorHandler } = require("./middlewares/error.middleware");

const app = express();
const allowedOrigins = [process.env.CLIENT_URL, "http://127.0.0.1:5500", "http://localhost:5500"].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("This origin is not allowed by CORS"));
  },
  credentials: true
}));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/uploads", express.static("uploads"));
app.use("/music", express.static("music"));
app.get("/api/health", (req, res) => res.json({ success: true, message: "SONORA API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/liked-songs", likedSongRoutes);
app.use("/api/bookmarks", bookmarkRoutes);

app.use(notFound);
app.use(errorHandler);
module.exports = app;
