// ==========================================
// 1. IMPORT FRAMEWORKS & INITIALIZATION
// ==========================================
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3002;

// Configure Express to use EJS as the presentation engine
app.set('view engine', 'ejs');
app.set('views', './views');

// ==========================================
// 2. MIDDLEWARE (The Request Translators)
// ==========================================
// This line intercepts raw form incoming data packets and turns them into clean JavaScript objects
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 3. TRANSIENT DATA STORAGE (The Temporary Counter)
// ==========================================
// Our in-memory array acting as a temporary sandbox database
let records = [];
let nextId = 101; // Generates unique tracking UIDs for registrants

// ==========================================
// 4. ROUTE ROUTING WORKFLOWS (GET & POST)
// ==========================================

// PATH A: Renders the primary registration form page
app.get('/', (req, res) => {
    // We pass empty error/input objects on initial load so the EJS fields don't throw crash errors
    res.render('form', { errors: {}, oldInput: {} });
});

// PATH B: Captures and processes submitted form information
app.post('/enroll', (req, res) => {
    // Destructure input properties straight out of the request body payload
    const { fullName, email, phone, course, experience } = req.body;
    let errors = {};

    // --- SERVER-SIDE VALIDATION FIREWALL ---
    
    // 1. Full Name Check
    if (!fullName || fullName.trim().length < 3) {
        errors.fullName = 'Backend Alert: Full Name must be at least 3 characters long.';
    }

    // 2. Email Verification via Regex Matching Pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        errors.email = 'Backend Alert: Please supply a authentic, properly formatted email domain layout.';
    }

    // 3. Contact Phone Structural Check
    if (!phone || !/^\d{10}$/.test(phone)) {
        errors.phone = 'Backend Alert: Mobile tracker sequence must contain exactly 10 numeric units.';
    }

    // 4. Dropdown Selection Tracker
    if (!course) {
        errors.course = 'Backend Alert: You must explicitly specify an academic focus track specialization.';
    }

    // 5. Radio Button Option Check
    if (!experience) {
        errors.experience = 'Backend Alert: Please declare an active experience proficiency tier level.';
    }

    // --- RE-RENDERING DECISION GATE ---
    // If our errors dictionary contains keys, something failed!
    if (Object.keys(errors).length > 0) {
        // Send the user back to the form page, passing along the errors AND what they already typed
        return res.render('form', { errors, oldInput: req.body });
    }

    // If it passes all firewalls, package it clean and push it into our memory ledger array
    const newRecord = {
        id: `REG-${nextId++}`,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        course,
        experience
    };

    records.push(newRecord);

    // Redirect the browser instantly over to the live storage dashboard
    res.redirect('/dashboard');
});

// PATH C: Displays the live table list of successfully validated data records
app.get('/dashboard', (req, res) => {
    res.render('dashboard', { records });
});

// ==========================================
// 5. SYSTEM RUNTIME SOCKET LISTENER
// ==========================================
app.listen(PORT, () => {
    console.log(`🚀 Core Server Operational Network Online: http://localhost:${PORT}`);
});