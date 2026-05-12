# AWS EC2 Complete Deployment Guide (No GitHub Required)

This guide contains the exact steps you need to follow tomorrow when you go to the office. It completely bypasses GitHub.

## Step 1: Prep Tonight (Do this now!)
1. Take the **`smart-delivery-box.zip`** file I just created in your project folder, and **email it to your office email**.
2. Email your AWS IoT Device Certificates (the 3 `.pem`/`.crt` files) to yourself as well.

## Step 2: Upload to AWS S3 (Tomorrow at the office)
1. Log into your AWS Console and search for **S3**.
2. Click **Create bucket** (Name it something like `smart-locker-demo-bucket-1234`). Leave all defaults and click **Create bucket**.
3. Open your new bucket, click **Upload**, and upload the `smart-delivery-box.zip` file you downloaded from your email.
4. Once uploaded, click on the file and copy its **S3 URI** (it will look like `s3://smart-locker-demo-bucket-1234/smart-delivery-box.zip`).

## Step 3: Launch an EC2 Instance
1. Go to your AWS Console and search for **EC2**.
2. Click **Launch Instance**.
3. **Name**: `Smart-Locker-Server`
4. **OS Images (AMI)**: Select **Ubuntu** (Ubuntu Server 24.04 LTS or 22.04 LTS).
5. **Instance Type**: `t2.micro` or `t3.micro` (Free Tier eligible).
6. **Key Pair**: Proceed without a key pair (not recommended for production, but fine for a quick demo if using EC2 connect) or create a new key pair and download it.
7. **Network Settings**: 
   - Check **Allow SSH traffic from Anywhere**
   - Check **Allow HTTP traffic from the internet**
   - Check **Allow HTTPS traffic from the internet**
8. **IMPORTANT: IAM Role**: Expand "Advanced Details", and under "IAM instance profile", select a role that has S3 read access (or create one in IAM with `AmazonS3ReadOnlyAccess`).
9. Click **Launch Instance**.

## Step 4: Configure the Server Security Group
1. Once the instance launches, click its **Security Group** link.
2. Click **Edit inbound rules** -> **Add rule**.
3. Type: `Custom TCP`, Port Range: `5000`, Source: `Anywhere-IPv4`.
4. Click **Add rule** again.
5. Type: `Custom TCP`, Port Range: `5173`, Source: `Anywhere-IPv4`.
6. Save rules.

## Step 5: Connect to your Server
Select your instance and click **Connect** at the top right. Use the **EC2 Instance Connect** tab (it opens a terminal right in your browser).

## Step 6: Download your Code & Install Node
Once connected, run these commands:
```bash
# Update server & Install Node
sudo apt update -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs unzip awscli

# Download the zip from S3 (Replace with your actual S3 URI from Step 2)
aws s3 cp s3://smart-locker-demo-bucket-1234/smart-delivery-box.zip ./

# Unzip the code
unzip smart-delivery-box.zip -d smart-delivery-box
cd smart-delivery-box
```

## Step 7: Setup the Backend & AWS IoT
```bash
cd backend
npm install
mkdir certs
```

Now, create your `.env` file:
```bash
nano .env
```
Paste this inside:
```env
AWS_IOT_ENDPOINT=your-iot-endpoint-ats.iot.region.amazonaws.com
AWS_IOT_CLIENT_ID=smart-delivery-backend
```
*(Press `Ctrl+X`, then `Y`, then `Enter` to save).*

Do the same for your certificates:
```bash
nano certs/private.pem.key
nano certs/certificate.pem.crt
nano certs/AmazonRootCA1.pem
```
*(Paste the contents from your email, then Ctrl+X, Y, Enter to save).*

## Step 8: Start the Backend
```bash
sudo npm install -g pm2
pm2 start server.js --name "locker-backend"
```

## Step 9: Start the Frontend
Open a new terminal tab via EC2 Instance Connect (or return to the main folder):
```bash
cd ../Frontend
npm install

# Run the frontend to be accessible over the internet
npm run dev -- --host 0.0.0.0
```

## Step 10: View the Dashboard!
Open your web browser and go to:
`http://<YOUR_EC2_PUBLIC_IP>:5173`

Clicking "Open Locker" will send an HTTP request to your EC2 backend, which will securely fire an MQTT message to AWS IoT Core, opening your ESP32 hardware!
