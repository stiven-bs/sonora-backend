const Bookmark = require("../models/Bookmark");
const Song = require("../models/Song");

exports.getBookmarkedSongs = async (req, res) => {
  const bookmarks = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate("songId");
  const songs = bookmarks.map((item) => item.songId).filter(Boolean).map((song) => ({ ...song.toObject(), bookmark: true, isBookmarked: true }));
  res.json({ success: true, total: songs.length, songs });
};

exports.bookmarkSong = async (req, res) => {
  const song = await Song.findById(req.params.songId);
  if (!song) return res.status(404).json({ success: false, message: "Song not found" });
  await Bookmark.updateOne(
    { userId: req.user._id, songId: song._id },
    { $setOnInsert: { userId: req.user._id, songId: song._id } },
    { upsert: true }
  );
  res.json({ success: true, message: "Song bookmarked", isBookmarked: true, bookmark: true });
};

exports.removeBookmark = async (req, res) => {
  await Bookmark.deleteOne({ userId: req.user._id, songId: req.params.songId });
  res.json({ success: true, message: "Bookmark removed", isBookmarked: false, bookmark: false });
};

exports.checkBookmark = async (req, res) => {
  const bookmarked = await Bookmark.exists({ userId: req.user._id, songId: req.params.songId });
  res.json({ success: true, isBookmarked: Boolean(bookmarked), bookmark: Boolean(bookmarked) });
};
