const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  username: { type: String, required: true, trim: true },
  displayName: { type: String, default: "" },
  avatar: { type: String, default: "https://placehold.co/300x300/101510/9cff57?text=SONORA" },
  bio: { type: String, default: "", maxlength: 160 }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
