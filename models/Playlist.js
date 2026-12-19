const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, default: "", maxlength: 250 },
  cover: { type: String, default: "https://placehold.co/600x600/101510/9cff57?text=My+Playlist" },
  songs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }],
  isDefault: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Playlist", playlistSchema);
