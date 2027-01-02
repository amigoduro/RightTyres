const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer'); // 🚀 NEW: The Email Engine

const app = express();
app.use(cors()); 
app.use(express.json()); 

// 🚀 THE FIX: This single line tells Node to host all your HTML and CSS files!
app.use(express.static(__dirname));

// 1. Connect to the XAMPP Vault
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'right_tyres',
    port: 3306
});

db.connect(err => {
    if (err) {
        console.error('CRITICAL: Cannot reach XAMPP. Is MySQL running in the Control Panel?');
        return;
    }
    console.log('Backend Engine LIVE: Connected to Right Tyres Master Database.');
});

// =====================================================================
// 📩 EMAIL ENGINE SETUP (NODEMAILER)
// =====================================================================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        // 👇 YOUR ACTUAL GOOGLE CREDENTIALS 👇
        user: 'righttyres7@gmail.com',        
        pass: 'pcqvtipzigsqkqvd'  
        // 👆 ================================================== 👆
    }
});

// =====================================================================
// 🔐 AUTHENTICATION & OTP ROUTES
// =====================================================================

// API Route 1: Generate & Send OTP (DIAGNOSTIC MODE ENABLED)
app.post('/api/request-otp', (req, res) => {
    const { name, phone, email } = req.body;
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    console.log(`➡️ Initiating OTP request for: ${email}`);

    const sql = `INSERT INTO fleet_managers (full_name, mobile_number, email, otp_code) 
                 VALUES (?, ?, ?, ?) 
                 ON DUPLICATE KEY UPDATE full_name=?, mobile_number=?, otp_code=?`;
    
    db.query(sql, [name, phone, email, otp, name, phone, otp], (err, result) => {
        if (err) {
            console.error("🔴 DATABASE CRASH:", err.message); // Forces terminal to show DB errors
            return res.status(500).json({ error: err.message });
        }

        console.log(`✅ Database saved. Attempting to send email via Google...`);

        const mailOptions = {
            from: '"Right Tyres Portal" <admin@righttyres.com>',
            to: email,
            subject: 'Your Secure Access Code - Right Tyres',
            text: `Hello ${name},\n\nYour Right Tyres authentication code is: ${otp}\n\nThis code will grant you access to the Fleet Profiler platform.\n\nDo not share this code.`
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error("🔴 EMAIL ENGINE CRASH:", error.message); // Forces terminal to show Email errors
                return res.status(500).json({ error: error.message });
            }
            console.log("🟢 SUCCESS: OTP Email Sent to", email);
            res.json({ success: true, message: 'OTP Transmitted.' });
        });
    });
});

// API Route 2: Verify OTP
app.post('/api/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    
    const sql = `SELECT * FROM fleet_managers WHERE email = ? AND otp_code = ?`;
    db.query(sql, [email, otp], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            // Update database to show user is successfully verified
            db.query(`UPDATE fleet_managers SET is_verified = TRUE WHERE email = ?`, [email]);
            res.json({ success: true });
        } else {
            res.status(401).json({ success: false, message: 'Invalid Authorization Code.' });
        }
    });
});

// =====================================================================
// 📩 NEW: SEND FINAL REPORT TO USER
// =====================================================================
app.post('/api/send-report', (req, res) => {
    const { email, reportData } = req.body;

    const mailOptions = {
        from: '"Right Tyres Analytics" <admin@righttyres.com>',
        to: email,
        subject: 'Your Right Tyres Fleet Procurement Report',
        html: `
            <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px;">
                <h2 style="color: #0d6efd; border-bottom: 2px solid #0d6efd; padding-bottom: 10px;">Strategic Procurement Summary</h2>
                <p>Hello,</p>
                <p>Here is the digital record of your Right Tyres fleet requirements:</p>
                <ul style="background: #f8fafc; padding: 20px; border-radius: 4px; list-style: none;">
                    <li style="margin-bottom: 10px;"><strong>Vehicle Configuration:</strong> ${reportData.vehicleType}</li>
                    <li style="margin-bottom: 10px;"><strong>Tyres Required:</strong> ${reportData.tyreQuantity} Units (${reportData.rimSize} Inch Rim)</li>
                    <li style="margin-bottom: 10px;"><strong>Approved Budget:</strong> ₹${reportData.budget} per unit</li>
                    <li style="margin-bottom: 10px;"><strong>Monthly Route Distance:</strong> ${reportData.runningKm} KM</li>
                    <li><strong>Base Location:</strong> ${reportData.city}</li>
                </ul>
                <p style="color: #64748b; font-size: 12px;">Please log back into the secure Right Tyres portal to review your real-time brand matches and CPK financial analysis.</p>
            </div>
        `
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error("🔴 REPORT EMAIL CRASH:", error.message);
            return res.status(500).json({ error: error.message });
        }
        console.log("🟢 SUCCESS: Formal Report Emailed to", email);
        res.json({ success: true, message: 'Report Emailed Successfully.' });
    });
});

// =====================================================================
// 🛡️ ADMIN DASHBOARD ROUTES
// =====================================================================

// API Route 3: Feed User Data to Admin Console
app.get('/api/admin/users', (req, res) => {
    // Fetches all users from the database, newest first
    db.query("SELECT * FROM fleet_managers ORDER BY join_date DESC", (err, results) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(results);
    });
});

// =====================================================================
// 📊 FLEET PROFILING DATA ROUTES
// =====================================================================

// API Route 4: The Master Data Catcher (Step 4 -> Database)
app.post('/api/save-fleet', (req, res) => {
    const { 
        vehicleType, axlePosition, tyreQuantity, brandPref, rimSize, runningKm, loadStatus, budget,
        vehicleAge, bodyWeight, loadCapacity, insuranceClaimed, serviceStatus, vehicleUse, lastAlignment, tyrePsi,
        purchaseTimeline, yearlyPairs, annualSpend, city, localArea, pincode
    } = req.body;
    
    const sqlQuery = `INSERT INTO fleet_profile_log 
        (Vehicle_Configuration, Axle_Position, Tyre_Quantity, Brand_Preference, Rim_Size, Monthly_Running_KM, Load_Status, Budget_Per_Unit, 
         Vehicle_Age, Body_Weight_Tons, Load_Capacity_Tons, Insurance_Claimed, Service_Status, Vehicle_Use, Last_Alignment, Tyre_PSI,
         Purchase_Timeline, Yearly_Pairs, Annual_Spend, City, Local_Area, Pincode) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [
        vehicleType, axlePosition, tyreQuantity, brandPref, rimSize, runningKm, loadStatus, budget,
        vehicleAge, bodyWeight, loadCapacity, insuranceClaimed, serviceStatus, vehicleUse, lastAlignment, tyrePsi,
        purchaseTimeline, yearlyPairs, annualSpend, city, localArea, pincode
    ];

    db.query(sqlQuery, values, (err, result) => {
        if (err) {
            console.error("Database Insert Error:", err);
            res.status(500).json({ error: 'Failed to inject data into XAMPP' });
        } else {
            console.log("Success: Master Fleet Report injected into phpMyAdmin!");
            res.status(200).json({ message: 'Data Secured' });
        }
    });
});

// API Route 5: The Admin Data Fetcher
app.get('/api/get-fleet-data', (req, res) => {
    const sqlQuery = "SELECT * FROM fleet_profile_log ORDER BY Record_Date DESC";
    
    db.query(sqlQuery, (err, results) => {
        if (err) {
            console.error("Database Fetch Error:", err);
            res.status(500).json({ error: 'Failed to retrieve data' });
        } else {
            res.status(200).json(results);
        }
    });
});

// 4. Keep the Server Running
app.listen(3000, '0.0.0.0', () => {
    console.log('System Routing Active on http://127.0.0.1:3000');
    console.log('Open your browser and go to: http://127.0.0.1:3000/login.html');
});
