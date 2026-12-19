const User = require("../models/User");

exports.getProfile = async (req, res) => {
  res.json({
    success: true,
    profile: {
      username: req.user.username,
      displayName: req.user.displayName,
      email: req.user.email,
      avatar: req.user.avatar,
      bio: req.user.bio
    }
  });
};

exports.updateProfile = async (req, res) => {
  const { username, displayName, email, bio } = req.body;

  if (username !== undefined) req.user.username = username.trim();
  if (displayName !== undefined) req.user.displayName = displayName.trim();
  if (email !== undefined) req.user.email = email.toLowerCase().trim();
  if (bio !== undefined) req.user.bio = bio.trim();
  if (req.body.avatar !== undefined) req.user.avatar = req.body.avatar;
  if (req.file) req.user.avatar = `/uploads/${req.file.filename}`;

  await req.user.save();

  res.json({
    success: true,
    profile: {
      username: req.user.username,
      displayName: req.user.displayName,
      email: req.user.email,
      avatar: req.user.avatar,
      bio: req.user.bio
    }
  });
};
