const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Playlist = require("../models/Playlist");
const createToken = require("../utils/createToken");

exports.register = async (req, res) => {
  const { email, password, username, displayName } = req.body;
  if (!email || !password || !username) {
    return res.status(400).json({ success: false, message: "email, password and username are required" });
  }
  if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });

  const normalizedEmail = email.toLowerCase().trim();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({ success: false, message: "Email is already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    email: normalizedEmail, password: hashedPassword, username,
    displayName: displayName || username
  });

  await Playlist.create({
    userId: user._id, title: "My Playlist", description: "Your personal playlist",
    isDefault: true
  });

  res.status(201).json({
    success: true,
    token: createToken(user._id),
    user: { id: user._id, email: user.email, username: user.username, displayName: user.displayName, avatar: user.avatar }
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required" });

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: "Email or password is incorrect" });
  }

  res.json({
    success: true,
    token: createToken(user._id),
    user: { id: user._id, email: user.email, username: user.username, displayName: user.displayName, avatar: user.avatar }
  });
};

exports.me = async (req, res) => {
  res.json({ success: true, user: req.user });
};
