const router = require("express").Router();
const controller = require("../controllers/profile.controller");
const protect = require("../middlewares/auth.middleware");
const asyncHandler = require("../utils/asyncHandler");
const upload = require("../middlewares/upload.middleware");

router.use(protect);

router.get("/", asyncHandler(controller.getProfile));

router.patch(
  "/",
  upload.single("avatar"),
  asyncHandler(controller.updateProfile)
);

module.exports = router;