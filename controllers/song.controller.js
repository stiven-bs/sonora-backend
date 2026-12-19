const Song = require("../models/Song");
const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function addUserSongState(songs, userId) {
  if (!userId) return songs.map((song) => ({ ...song.toObject(), like: false, isLiked: false, bookmark: false, isBookmarked: false }));
  const ids = songs.map((song) => song._id);
  const [likes, bookmarks] = await Promise.all([
    Like.find({ userId, songId: { $in: ids } }).select("songId"),
    Bookmark.find({ userId, songId: { $in: ids } }).select("songId")
  ]);
  const likedIds = new Set(likes.map((item) => item.songId.toString()));
  const bookmarkedIds = new Set(bookmarks.map((item) => item.songId.toString()));
  return songs.map((song) => {
    const id = song._id.toString();
    const liked = likedIds.has(id);
    const bookmarked = bookmarkedIds.has(id);
    return { ...song.toObject(), like: liked, isLiked: liked, bookmark: bookmarked, isBookmarked: bookmarked };
  });
}

exports.getSongs = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);
  const filter = {};
  if (req.query.genre) filter.genre = new RegExp(`^${escapeRegex(req.query.genre)}$`, "i");
  if (req.query.q) filter.$text = { $search: req.query.q };
  if (req.query.popular === "true") filter.popular = true;
  const [songs, total] = await Promise.all([
    Song.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Song.countDocuments(filter)
  ]);
  res.json({ success: true, page, limit, total, pages: Math.ceil(total / limit), songs: await addUserSongState(songs, req.user?._id) });
};

exports.getSong = async (req, res) => {
  const song = await Song.findById(req.params.id);
  if (!song) return res.status(404).json({ success: false, message: "Song not found" });
  const [withState] = await addUserSongState([song], req.user?._id);
  res.json({ success: true, song: withState });
};

exports.searchSongs = async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.status(400).json({ success: false, message: "Search query q is required" });
  const safeQuery = escapeRegex(q);
  const songs = await Song.find({
    $or: [
      { title: new RegExp(safeQuery, "i") },
      { artist: new RegExp(safeQuery, "i") },
      { album: new RegExp(safeQuery, "i") }
    ]
  }).sort({ title: 1 }).limit(50);
  res.json({ success: true, total: songs.length, songs: await addUserSongState(songs, req.user?._id) });
};

exports.getGenres = async (req, res) => {
  const genres = await Song.distinct("genre");
  res.json({ success: true, genres });
};
