const mongoose = require("mongoose");

const songSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, required: true, trim: true },
  album: { type: String, default: "Single" },
  cover: { type: String, default: "" },
  audioUrl: { type: String, required: true },
  duration: { type: Number, required: true, min: 0 },
  genre: { type: String, default: "Electronic" },
  popular: { type: Boolean, default: false }
}, { timestamps: true });

songSchema.index({ title: "text", artist: "text", album: "text" });
module.exports = mongoose.model("Song", songSchema);
