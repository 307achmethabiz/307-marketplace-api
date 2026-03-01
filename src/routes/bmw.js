const router = require("express").Router();
const c = require("../controllers/bmwController");

router.get("/health", c.health);
router.get("/chassis", c.getAllChassis);
router.get("/engines", c.getAllEngines);
router.get("/chassis/:code/parts", c.getPartsByChassis);

module.exports = router;