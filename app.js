const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
const Contact = require("./models/Contact");
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const session = require('express-session');
const flash = require('connect-flash');

const mongo_url = 'mongodb://127.0.0.1:27017/portfolio';

// MongoDB connection
async function main() {
  await mongoose.connect(mongo_url);
}

main()
  .then(() => console.log("Connected to database"))
  .catch((err) => console.log(err));

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.engine("ejs", ejsMate);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: 'yourSecretKey', 
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 60000 * 60 } // 1 hour session
}));

// Flash messages
app.use(flash());

// Make flash messages available to all templates
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  next();
});

// Routes
app.get("/", (req, res) => {
  res.render("portfolio/home");
});

app.get("/skills", (req, res) => {
  res.render("portfolio/skills");
});

app.get("/education", (req, res) => {
  res.render("portfolio/education");
});

// Contact form handling (WITH EMAIL DISABLED FOR NOW)
app.post("/contact", async (req, res) => {
  const { name, email, message } = req.body;

  try {
    console.log("Received contact form data:", { name, email, message });
    
    // 1. Save to database only (this will work)
    await Contact.create({ name, email, message });
    console.log("Saved to database successfully");

    // 2. Skip email for now (comment out all email code)
    /*
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "asdsahil25@gmail.com",
        pass: "your-app-password-here",
      },
    });

    let mailOptions = {
      from: 'asdsahil25@gmail.com',
      to: email,
      subject: "New Contact Form Submission",
      text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}\n\nThank you for your message!`,
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
    */

    // 3. Success response
    req.flash('success_msg', 'Your message has been sent successfully!');
    res.redirect('/');
    
  } catch (err) {
    console.error("Error:", err.message);
    req.flash('error_msg', 'Something went wrong. Please try again.');
    res.redirect('/');
  }
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});