const fs = require("fs");
const { get } = require("http");
const path = require("path");
const { publishToTopic } = require("../services/iotService");

const deliveriesPath = path.join(__dirname, "../data/deliveries.json");
const boxesPath = path.join(__dirname, "../data/boxes.json");
const usersPath = path.join(__dirname, "../data/users.json");

const expectDelivery = (req, res) => {

    const { user_id, expected_time, package_size, delivery_company, delivery_phone } = req.body;

    if (!user_id || !expected_time || !package_size || !delivery_company || !delivery_phone) {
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
        delivery_company,
        delivery_phone,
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

    // Read deliveries to find the access_code
    let access_code = null;
    try {
        const deliveries = JSON.parse(fs.readFileSync(deliveriesPath, "utf-8"));
        const activeDelivery = deliveries.find(d => d.allocated_box === box_id && d.status !== "retrieved");
        if (activeDelivery) {
            access_code = activeDelivery.access_code;
        }
    } catch (err) {
        console.error("Error reading deliveries:", err);
    }

    console.log(`Unlock command sent to ${box_id}`);

    // Publish MQTT command to ESP32 via AWS IoT
    publishToTopic(`locker/${box_id}/command`, {
        action: "open",
        timestamp: Date.now()
    });

    res.status(200).json({
        message: `Box ${box_id} unlocked successfully`,
        access_code: access_code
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
    const boxes = JSON.parse(fs.readFileSync(boxesPath, "utf-8"));
    const deliveries = JSON.parse(fs.readFileSync(deliveriesPath, "utf-8"));

    // Attach owner_id to occupied boxes so frontend knows who can open them
    const enrichedBoxes = boxes.map(box => {
        if (box.status === "occupied") {
            const activeDelivery = deliveries.find(d => d.allocated_box === box.box_id && d.status !== "retrieved");
            if (activeDelivery) {
                box.owner_id = activeDelivery.user_id;
            }
        }
        return box;
    });

    res.status(200).json(enrichedBoxes);
};

const verifyDeliveryPerson = (req, res) => {
    const { delivery_company, delivery_phone } = req.body;

    if (!delivery_company || !delivery_phone) {
        return res.status(400).json({ message: "Company and Phone are required" });
    }

    try {
        const deliveries = JSON.parse(fs.readFileSync(deliveriesPath, "utf-8"));
        const expectedDelivery = deliveries.find(
            d => d.delivery_company === delivery_company && 
                 d.delivery_phone === delivery_phone && 
                 d.status === "box_allocated"
        );

        if (expectedDelivery) {
            // Optionally, publish MQTT to open the box for the delivery person
            publishToTopic(`locker/${expectedDelivery.allocated_box}/command`, {
                action: "open",
                timestamp: Date.now()
            });

            return res.status(200).json({
                message: "Delivery verified",
                allocated_box: expectedDelivery.allocated_box
            });
        } else {
            return res.status(404).json({ message: "No expected delivery found for these details." });
        }
    } catch (err) {
        console.error("Error in verifyDeliveryPerson:", err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const register = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ message: "User already exists" });
    }

    users.push({ email, password });
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    res.status(201).json({ message: "User registered successfully", email });
};

const login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        res.status(200).json({ message: "Login successful", email: user.email });
    } else {
        res.status(401).json({ message: "Invalid credentials" });
    }
};

module.exports = {
    expectDelivery,
    openBox,
    completeDelivery,
    retrievePackage,
    getBoxes,
    verifyDeliveryPerson,
    register,
    login
};