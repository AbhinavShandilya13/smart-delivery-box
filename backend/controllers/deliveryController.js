const fs = require("fs");
const { get } = require("http");
const path = require("path");

const deliveriesPath = path.join(__dirname, "../data/deliveries.json");
const boxesPath = path.join(__dirname, "../data/boxes.json");

const expectDelivery = (req, res) => {

    const { user_id, expected_time, package_size } = req.body;

    if (!user_id || !expected_time || !package_size) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // READ BOXES
    const boxes = JSON.parse(
        fs.readFileSync(boxesPath, "utf-8")
    );

    // FIND AVAILABLE BOX
    const availableBox = boxes.find(
        box =>
            box.size === package_size &&
            box.status === "available"
    );

    if (!availableBox) {
        return res.status(404).json({
            message: "No available box found"
        });
    }

    // MARK BOX OCCUPIED
    availableBox.status = "occupied";

    fs.writeFileSync(
        boxesPath,
        JSON.stringify(boxes, null, 2)
    );

    // READ DELIVERIES
    const deliveries = JSON.parse(
        fs.readFileSync(deliveriesPath, "utf-8")
    );

    const newDelivery = {
        delivery_id: `DEL_${Date.now()}`,
        user_id,
        expected_time,
        package_size,
        allocated_box: availableBox.box_id,
        access_code: Math.floor(1000 + Math.random() * 9000),
        status: "box_allocated"
        
    };

    deliveries.push(newDelivery);

    fs.writeFileSync(
        deliveriesPath,
        JSON.stringify(deliveries, null, 2)
    );

    res.status(201).json({
        message: "Box allocated successfully",
        delivery: newDelivery
    });
};
const openBox = (req, res) => {

    const { box_id } = req.body;

    if (!box_id) {
        return res.status(400).json({
            message: "Box ID is required"
        });
    }

    console.log(`Unlock command sent to ${box_id}`);

    res.status(200).json({
        message: `Box ${box_id} unlocked successfully`
    });
};
const completeDelivery = (req, res) => {

    const { delivery_id } = req.body;

    if (!delivery_id) {
        return res.status(400).json({
            message: "Delivery ID is required"
        });
    }

    const deliveries = JSON.parse(
        fs.readFileSync(deliveriesPath, "utf-8")
    );

    const delivery = deliveries.find(
        d => d.delivery_id === delivery_id
    );

    if (!delivery) {
        return res.status(404).json({
            message: "Delivery not found"
        });
    }

    delivery.status = "delivered";

    fs.writeFileSync(
        deliveriesPath,
        JSON.stringify(deliveries, null, 2)
    );

    console.log(`Delivery ${delivery_id} completed`);

    res.status(200).json({
        message: "Delivery completed successfully",
        delivery
    });
};
const retrievePackage = (req, res) => {

    const { delivery_id } = req.body;

    if (!delivery_id) {
        return res.status(400).json({
            message: "Delivery ID is required"
        });
    }

    const deliveries = JSON.parse(
        fs.readFileSync(deliveriesPath, "utf-8")
    );

    const boxes = JSON.parse(
        fs.readFileSync(boxesPath, "utf-8")
    );

    const delivery = deliveries.find(
        d => d.delivery_id === delivery_id
    );

    if (!delivery) {
        return res.status(404).json({
            message: "Delivery not found"
        });
    }

    const box = boxes.find(
        b => b.box_id === delivery.allocated_box
    );

    if (!box) {
        return res.status(404).json({
            message: "Box not found"
        });
    }

    // FREE THE BOX
    box.status = "available";

    // UPDATE DELIVERY STATUS
    delivery.status = "retrieved";

    fs.writeFileSync(
        deliveriesPath,
        JSON.stringify(deliveries, null, 2)
    );

    fs.writeFileSync(
        boxesPath,
        JSON.stringify(boxes, null, 2)
    );

    console.log(`Package retrieved from ${box.box_id}`);

    res.status(200).json({
        message: "Package retrieved successfully",
        delivery
    });
};
const getBoxes = (req, res) => {

    const boxes = JSON.parse(
        fs.readFileSync(boxesPath, "utf-8")
    );

    res.status(200).json(boxes);
};

module.exports = {
    expectDelivery,
    openBox,
    completeDelivery,
    retrievePackage,
    getBoxes
};