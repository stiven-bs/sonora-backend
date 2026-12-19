const mongoose = require("mongoose");

const bookmarkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  songId: { type: mongoose.Schema.Types.ObjectId, ref: "Song", required: true }
}, { timestamps: true });

bookmarkSchema.index({ userId: 1, songId: 1 }, { unique: true });
module.exports = mongoose.model("Bookmark", bookmarkSchema);
