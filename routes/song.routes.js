const router = require("express").Router();
const controller = require("../controllers/song.controller");
const asyncHandler = require("../utils/asyncHandler");
const optionalAuth = require("../middlewares/optionalAuth.middleware");

router.use(optionalAuth);

router.get("/", asyncHandler(controller.getSongs));
router.get("/search", asyncHandler(controller.searchSongs));
router.get("/genres", asyncHandler(controller.getGenres));
router.get("/:id", asyncHandler(controller.getSong));
module.exports = router;
