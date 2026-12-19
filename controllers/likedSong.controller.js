const Like = require("../models/Like");
const Song = require("../models/Song");

exports.getLikedSongs = async (req, res) => {
  const likes = await Like.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate("songId");
  const songs = likes.map((like) => like.songId).filter(Boolean).map((song) => ({ ...song.toObject(), like: true, isLiked: true }));
  res.json({ success: true, total: songs.length, songs });
};

exports.likeSong = async (req, res) => {
  const song = await Song.findById(req.params.songId);
  if (!song) return res.status(404).json({ success: false, message: "Song not found" });
  await Like.updateOne(
    { userId: req.user._id, songId: song._id },
    { $setOnInsert: { userId: req.user._id, songId: song._id } },
    { upsert: true }
  );
  res.json({ success: true, message: "Song liked", isLiked: true, like: true });
};

exports.unlikeSong = async (req, res) => {
  await Like.deleteOne({ userId: req.user._id, songId: req.params.songId });
  res.json({ success: true, message: "Song unliked", isLiked: false, like: false });
};

exports.checkLike = async (req, res) => {
  const liked = await Like.exists({ userId: req.user._id, songId: req.params.songId });
  res.json({ success: true, isLiked: Boolean(liked), like: Boolean(liked) });
};
