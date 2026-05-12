const awsIot = require("aws-iot-device-sdk");
const path = require("path");
require("dotenv").config();

// Default paths if .env is missing, relative to backend directory
const keyPath = process.env.AWS_IOT_KEY_PATH || path.join(__dirname, "../certs/private.pem.key");
const certPath = process.env.AWS_IOT_CERT_PATH || path.join(__dirname, "../certs/certificate.pem.crt");
const caPath = process.env.AWS_IOT_CA_PATH || path.join(__dirname, "../certs/AmazonRootCA1.pem");
const clientId = process.env.AWS_IOT_CLIENT_ID || `smart-delivery-backend-${Math.floor(Math.random() * 100000)}`;
const host = process.env.AWS_IOT_ENDPOINT;

let device = null;

if (!host) {
    console.warn("⚠️ AWS_IOT_ENDPOINT is not defined in .env. IoT Core will not be connected.");
} else {
    try {
        device = awsIot.device({
            keyPath: keyPath,
            certPath: certPath,
            caPath: caPath,
            clientId: clientId,
            host: host
        });

        device.on("connect", () => {
            console.log("✅ AWS IoT Core connected successfully!");
            // Optionally subscribe to topics here
            // device.subscribe("locker/+/status");
        });

        device.on("error", (error) => {
            console.error("❌ AWS IoT Core error:", error);
        });

        device.on("offline", () => {
            console.warn("⚠️ AWS IoT Core offline.");
        });

        device.on("reconnect", () => {
            console.log("🔄 AWS IoT Core reconnecting...");
        });
        
    } catch (err) {
        console.error("❌ Failed to initialize AWS IoT Core Device:", err.message);
        console.warn("Make sure your certificates are placed in the 'backend/certs' directory.");
    }
}

/**
 * Publishes a payload to a specified MQTT topic.
 * @param {string} topic - The MQTT topic to publish to.
 * @param {object} payload - The JSON payload to send.
 */
const publishToTopic = (topic, payload) => {
    if (device) {
        console.log(`📡 Publishing to ${topic}:`, payload);
        device.publish(topic, JSON.stringify(payload));
    } else {
        console.warn(`⚠️ [Mock IoT] Would have published to ${topic}:`, payload);
    }
};

module.exports = {
    publishToTopic,
    device
};
