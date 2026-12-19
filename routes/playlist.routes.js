const upload = require("../middlewares/upload.middleware");
const router = require("express").Router();
const controller = require("../controllers/playlist.controller");
const protect = require("../middlewares/auth.middleware");
const asyncHandler = require("../utils/asyncHandler");

router.use(protect);
router.get("/", asyncHandler(controller.getPlaylists));
router.post("/", upload.single("cover"), asyncHandler(controller.createPlaylist));
router.get("/liked-songs", asyncHandler((req, res) => {
  req.params.id = "liked-songs";
  return controller.getPlaylist(req, res);
}));
router.get("/:id", asyncHandler(controller.getPlaylist));
router.patch("/:id", upload.single("cover"), asyncHandler(controller.updatePlaylist));
router.delete("/:id", asyncHandler(controller.deletePlaylist));
router.post("/:id/songs", asyncHandler(controller.addSong));
router.delete(
  "/songs/:songId",
  asyncHandler(controller.removeSongFromAllPlaylists)
);
module.exports = router;
