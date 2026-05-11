const express = require("express");

const router = express.Router();

const {
    expectDelivery,
    openBox,
    completeDelivery,
    retrievePackage,
    getBoxes
} = require("../controllers/deliveryController");

router.post("/expect-delivery", expectDelivery);
router.post("/open-box", openBox);
router.post("/complete-delivery", completeDelivery);
router.post("/retrieve-package", retrievePackage);
router.get("/boxes", getBoxes);

module.exports = router;