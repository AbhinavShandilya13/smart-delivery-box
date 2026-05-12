const express = require("express");

const router = express.Router();

const {
    expectDelivery,
    openBox,
    completeDelivery,
    retrievePackage,
    getBoxes,
    verifyDeliveryPerson,
    login,
    register
} = require("../controllers/deliveryController");

router.post("/expect-delivery", expectDelivery);
router.post("/open-box", openBox);
router.post("/complete-delivery", completeDelivery);
router.post("/retrieve-package", retrievePackage);
router.post("/verify-delivery-person", verifyDeliveryPerson);
router.get("/boxes", getBoxes);
router.post("/login", login);
router.post("/register", register);

module.exports = router;