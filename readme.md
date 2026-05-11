# Smart Delivery Box 📦

A cloud-managed IoT-based secure parcel delivery system designed for apartments, offices, and smart societies.

---

## 🚀 Project Overview

The Smart Delivery Box dynamically allocates available lockers for package delivery using a smart backend allocation system.

Users can:
- Expect deliveries
- Receive dynamically allocated smart boxes
- Open delivery boxes
- Complete deliveries
- Retrieve packages securely

---

## 🛠 Tech Stack

### Frontend
- React.js
- Axios
- CSS

### Backend
- Node.js
- Express.js

### Planned Cloud Stack
- AWS API Gateway
- AWS IoT Core
- MQTT
- ESP32

---

## 📦 Features Implemented

- Dynamic smart box allocation
- Occupancy tracking
- Access code generation
- Delivery workflow
- Package retrieval workflow
- Live box status updates
- Frontend-backend integration
- REST APIs

---

## 🔌 APIs Implemented

### POST `/expect-delivery`
Creates a delivery request and allocates a smart box.

### POST `/open-box`
Simulates opening a delivery box.

### POST `/complete-delivery`
Marks delivery as completed.

### POST `/retrieve-package`
Allows user package retrieval.

### GET `/boxes`
Returns live box status.

---

## 🧠 System Architecture

```text
Customer App → AWS API Gateway → Backend → Database → AWS IoT Core → ESP32 Smart Box
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-delivery-box.git
```

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

## 🔮 Future Improvements

- AWS Integration
- MQTT Communication
- QR Authentication
- OTP Verification
- Admin Dashboard
- Notifications
- Sensor Monitoring
- ESP32 Integration

---

## 📷 Project Status

✅ Functional Full-Stack Prototype Completed

---

## 👨‍💻 Author

Abhinav Shandilya