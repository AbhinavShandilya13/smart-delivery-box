const awsIot = require("aws-iot-device-sdk");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

// This mock script acts as the ESP32.
// It uses the same certs as the backend for testing, 
// though in reality, the ESP32 would have its own certificate.

const keyPath = process.env.AWS_IOT_KEY_PATH || path.join(__dirname, "../certs/private.pem.key");
const certPath = process.env.AWS_IOT_CERT_PATH || path.join(__dirname, "../certs/certificate.pem.crt");
const caPath = process.env.AWS_IOT_CA_PATH || path.join(__dirname, "../certs/AmazonRootCA1.pem");
const clientId = `mock-esp32-${Math.floor(Math.random() * 100000)}`;
const host = process.env.AWS_IOT_ENDPOINT;

if (!host) {
    console.error("❌ AWS_IOT_ENDPOINT is not defined in .env");
    process.exit(1);
}

const device = awsIot.device({
    keyPath: keyPath,
    certPath: certPath,
    caPath: caPath,
    clientId: clientId,
    host: host
});

device.on("connect", () => {
    console.log("✅ Mock ESP32 connected to AWS IoT Core!");
    
    // Subscribe to all command topics for lockers
    const topic = "locker/+/command";
    device.subscribe(topic);
    console.log(`📡 Subscribed to topic: ${topic}`);
});

device.on("message", (topic, payload) => {
    console.log(`\n🔔 [ESP32] Received message on topic: ${topic}`);
    try {
        const data = JSON.parse(payload.toString());
        console.log("   Payload:", data);
        
        if (data.action === "open") {
            const boxId = topic.split('/')[1];
            console.log(`   🔓 Physical Locker ${boxId} would open now (Relay activated!)`);
        }
    } catch (e) {
        console.log("   Payload (Raw):", payload.toString());
    }
});

device.on("error", (error) => {
    console.error("❌ MQTT Error:", error);
});

device.on("offline", () => {
    console.warn("⚠️ Mock ESP32 offline.");
});

device.on("close", () => {
    console.log("🔌 Mock ESP32 connection closed.");
});
