const router = require("express").Router();
const controller = require("../controllers/likedSong.controller");
const protect = require("../middlewares/auth.middleware");
const asyncHandler = require("../utils/asyncHandler");

router.use(protect);
router.get("/", asyncHandler(controller.getLikedSongs));
router.put("/:songId", asyncHandler(controller.likeSong));
router.delete("/:songId", asyncHandler(controller.unlikeSong));
router.get("/:songId/status", asyncHandler(controller.checkLike));
module.exports = router;
