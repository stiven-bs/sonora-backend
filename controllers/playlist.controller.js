const Playlist = require("../models/Playlist");
const Song = require("../models/Song");
const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");
const LIKED_PLAYLIST_ID = "liked-songs";



async function addLikeState(songs, userId) {
  const ids = songs.map((song) => song._id);

  if (!ids.length) return [];

  const [likes, bookmarks] = await Promise.all([
    Like.find({
      userId,
      songId: { $in: ids }
    }).select("songId"),

    Bookmark.find({
      userId,
      songId: { $in: ids }
    }).select("songId")
  ]);

  const likedIds = new Set(
    likes.map((item) => item.songId.toString())
  );

  const bookmarkedIds = new Set(
    bookmarks.map((item) => item.songId.toString())
  );

  return songs.map((song) => {
    const songData =
      typeof song.toObject === "function"
        ? song.toObject()
        : song;

    const id = song._id.toString();
    const liked = likedIds.has(id);
    const bookmarked = bookmarkedIds.has(id);

    return {
      ...songData,
      like: liked,
      isLiked: liked,
      bookmark: bookmarked,
      isBookmarked: bookmarked
    };
  });
}


async function getLikedPlaylist(userId) {
  const likes = await Like.find({ userId }).sort({ createdAt: -1 }).populate("songId");
  const songs = likes.map((item) => item.songId).filter(Boolean).map((song) => ({
    ...song.toObject(), like: true, isLiked: true
  }));
  return {
    _id: LIKED_PLAYLIST_ID, userId, title: "Liked Songs",
    description: "All songs you have liked",
    cover: "https://placehold.co/600x600/101510/9cff57?text=Liked+Songs",
    songs, isDefault: false, isVirtual: true, createdAt: null, updatedAt: null
  };
}

exports.getPlaylists = async (req, res) => {
  const [playlists, likedPlaylist] = await Promise.all([
    Playlist.find({ userId: req.user._id }).populate("songs"),
    getLikedPlaylist(req.user._id)
  ]);
  const formattedPlaylists = await Promise.all(playlists.map(async (playlist) => {
    const data = playlist.toObject();
    data.songs = await addLikeState(data.songs, req.user._id);
    return data;
  }));
  res.json({ success: true, playlists: [likedPlaylist, ...formattedPlaylists] });
};


exports.createPlaylist = async (req, res) => {
  const { title, description } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Playlist title is required",
    });
  }

  const playlistData = {
    userId: req.user._id,
    title: title.trim(),
    description
  };
  if (req.body.cover) playlistData.cover = req.body.cover;
  if (req.file) playlistData.cover = `/uploads/${req.file.filename}`;

  const playlist = await Playlist.create(playlistData);

  res.status(201).json({
    success: true,
    playlist,
  });
};


exports.getPlaylist = async (req, res) => {
  if (req.params.id === LIKED_PLAYLIST_ID) {
    return res.json({ success: true, playlist: await getLikedPlaylist(req.user._id) });
  }
  const playlist = await Playlist.findOne({ _id: req.params.id, userId: req.user._id }).populate("songs");
  if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found" });
  const data = playlist.toObject();
  data.songs = await addLikeState(data.songs, req.user._id);
  res.json({ success: true, playlist: data });
};

exports.updatePlaylist = async (req, res) => {
  if (req.params.id === LIKED_PLAYLIST_ID) return res.status(400).json({ success: false, message: "Liked Songs is a virtual playlist and cannot be edited" });
  const playlist = await Playlist.findOne({ _id: req.params.id, userId: req.user._id });
  if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found" });
  ["title", "description", "cover"].forEach((key) => {
    if (req.body[key] !== undefined) playlist[key] = req.body[key];
  });
  if (req.file) playlist.cover = `/uploads/${req.file.filename}`;
  await playlist.save();
  res.json({ success: true, playlist });
};


exports.deletePlaylist = async (req, res) => {
  if (req.params.id === LIKED_PLAYLIST_ID) {
    return res.status(400).json({
      success: false,
      message: "Liked Songs is a virtual playlist and cannot be deleted"
    });
  }

  const playlist = await Playlist.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!playlist) {
    return res.status(404).json({
      success: false,
      message: "Playlist not found"
    });
  }

  // Save deleted playlist songs
  const deletedSongIds = playlist.songs;

  // Delete playlist
  await playlist.deleteOne();

  // Get songs from remaining playlists
  const remainingPlaylists = await Playlist.find({
    userId: req.user._id
  }).select("songs");

  const remainingSongIds = new Set(
    remainingPlaylists.flatMap(p =>
      p.songs.map(id => id.toString())
    )
  );

  // Find songs that are no longer in any playlist
  const removableSongIds = deletedSongIds.filter(
    id => !remainingSongIds.has(id.toString())
  );

  // Remove their bookmarks
  await Bookmark.deleteMany({
    userId: req.user._id,
    songId: { $in: removableSongIds }
  });

  res.json({
    success: true,
    message: "Playlist deleted"
  });
};


exports.addSong = async (req, res) => {
  if (req.params.id === LIKED_PLAYLIST_ID) {
    return res.status(400).json({
      success: false,
      message: "Like a song to add it to Liked Songs"
    });
  }

  const [playlist, song] = await Promise.all([
    Playlist.findOne({
      _id: req.params.id,
      userId: req.user._id
    }),
    Song.findById(req.body.songId)
  ]);

  if (!playlist) {
    return res.status(404).json({
      success: false,
      message: "Playlist not found"
    });
  }

  if (!song) {
    return res.status(404).json({
      success: false,
      message: "Song not found"
    });
  }

  if (playlist.songs.some((id) => id.equals(song._id))) {
    return res.status(409).json({
      success: false,
      message: "Song is already in this playlist"
    });
  }

  playlist.songs.push(song._id);
  await playlist.save();

  // Automatically bookmark the song
  await Bookmark.updateOne(
    {
      userId: req.user._id,
      songId: song._id
    },
    {
      $setOnInsert: {
        userId: req.user._id,
        songId: song._id
      }
    },
    { upsert: true }
  );

  await playlist.populate("songs");

  const data = playlist.toObject();
  data.songs = await addLikeState(data.songs, req.user._id);

  res.json({
    success: true,
    playlist: data
  });
};


exports.removeSong = async (req, res) => {
  if (req.params.id === LIKED_PLAYLIST_ID) return res.status(400).json({ success: false, message: "Unlike the song to remove it from Liked Songs" });
  const playlist = await Playlist.findOne({ _id: req.params.id, userId: req.user._id });
  if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found" });
  playlist.songs = playlist.songs.filter((id) => id.toString() !== req.params.songId);
  await playlist.save();
  await playlist.populate("songs");
  const data = playlist.toObject();
  data.songs = await addLikeState(data.songs, req.user._id);
  res.json({ success: true, playlist: data });
};


exports.removeSongFromAllPlaylists = async (req, res) => {
  const { songId } = req.params;

  const song = await Song.findById(songId);

  if (!song) {
    return res.status(404).json({
      success: false,
      message: "Song not found"
    });
  }

  const result = await Playlist.updateMany(
    {
      userId: req.user._id,
      songs: song._id
    },
    {
      $pull: { songs: song._id }
    }
  );

  // Remove bookmark automatically
  await Bookmark.deleteOne({
    userId: req.user._id,
    songId: song._id
  });

  res.json({
    success: true,
    message: "Song removed from playlists and bookmarks",
    modifiedPlaylists: result.modifiedCount,
    bookmark: false,
    isBookmarked: false
  });
};
