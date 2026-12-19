const router = require("express").Router();
const controller = require("../controllers/bookmark.controller");
const protect = require("../middlewares/auth.middleware");
const asyncHandler = require("../utils/asyncHandler");

router.use(protect);
router.get("/", asyncHandler(controller.getBookmarkedSongs));
router.put("/:songId", asyncHandler(controller.bookmarkSong));
router.delete("/:songId", asyncHandler(controller.removeBookmark));
router.get("/:songId/status", asyncHandler(controller.checkBookmark));
module.exports = router;
