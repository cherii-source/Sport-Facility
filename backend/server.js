const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const { randomBytes } = require("crypto");
require("dotenv").config();

const app = express();
app.use(cors({ origin:process.env.FRONTEND_URL || "http://localhost:5174" }));
app.use(express.json());
const db = mysql.createPool({ host: process.env.DB_HOST || "localhost", port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER || "root", password: process.env.DB_PASSWORD || "", database: process.env.DB_NAME || "sportweb_demo", waitForConnections: true, connectionLimit: 10 });

const authenticate=require("./local-auth.cjs")(app,db);
app.get("/",(_req,res)=>res.json({status:"ok"}));
app.get("/api/status",(_req,res)=>res.json({success:true}));
app.get("/api/me", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT id, full_name, binusian_id, email, role, created_at FROM users WHERE id = ?", [req.user.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Profile error:", error.message);
    res.status(500).json({ success: false, message: "Could not load the profile." });
  }
});
  app.put("/api/me", authenticate, async (req, res) => { const name = String(req.body.full_name || "").trim(); const binusianId = String(req.body.binusian_id || "").trim() || null; if (name.length < 2) return res.status(400).json({ success: false, message: "Name must contain at least 2 characters." }); try { await db.execute("UPDATE users SET full_name = ?, binusian_id = ? WHERE id = ?", [name, binusianId, req.user.id]); const [rows] = await db.execute("SELECT id, full_name, binusian_id, email FROM users WHERE id = ?", [req.user.id]); res.json({ success: true, data: rows[0] }); } catch (error) { console.error("Profile update error:", error.message); res.status(500).json({ success: false, message: "Could not save the profile." }); } });
app.get("/api/db-status", authenticate, async (_req, res) => {
  try {
    const [tables] = await db.query("SHOW TABLES");
    const schema = {};
    for (const row of tables) {
      const tableName = Object.values(row)[0];
      const [columns] = await db.query("SHOW COLUMNS FROM " + tableName);
      schema[tableName] = columns.map((column) => ({ name: column.Field, type: column.Type, required: column.Null === "NO", key: column.Key || null }));
    }
    res.json({ success: true, database: process.env.DB_NAME || "sportweb", tables: schema });
  } catch (error) {
    console.error("DB status error:", error.message);
    res.status(500).json({ success: false, message: "Could not read the database.", detail: error.message });
  }
});

app.get("/api/facilities", async (req, res) => {
  try {
    let sql = "SELECT id, name, category, location, description, capacity, image_url, is_active FROM facilities WHERE is_active = 1 AND status = 'available'";
    const params = [];
    if (req.query.category) { sql += " AND category = ?"; params.push(req.query.category); }
    sql += " ORDER BY name ASC";
    const [rows] = await db.execute(sql, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Facilities error:", error.message);
    res.status(500).json({ success: false, message: "Could not load facilities." });
  }
});
app.get("/api/facilities/:id", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT id, name, category, location, description, capacity, image_url, is_active FROM facilities WHERE id = ? AND is_active = 1 AND status = 'available'", [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Facility not found." });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Facility detail error:", error.message);
    res.status(500).json({ success: false, message: "Could not load facility details." });
  }
});

app.get("/api/bookings", authenticate, async (req, res) => {
  try {
    const sql = "SELECT b.id, b.booking_code, b.user_id, b.facility_id, f.name AS facility_name, f.category, f.location, b.booking_date, b.start_time, b.end_time, b.duration, b.status, b.created_at FROM bookings b JOIN facilities f ON f.id = b.facility_id WHERE b.user_id = ? ORDER BY b.booking_date DESC, b.start_time DESC";
    const [rows] = await db.execute(sql, [req.user.id]);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Bookings error:", error.message);
    res.status(500).json({ success: false, message: "Could not load booking history." });
  }
});

app.post("/api/bookings", authenticate, async (req, res) => {
  const { facility_id, booking_date, start_time, end_time, duration } = req.body;
  const facilityId = Number(facility_id);
  const durationHours = Number(duration);
  if (!Number.isInteger(facilityId) || facilityId < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(String(booking_date || "")) || !/^\d{2}:\d{2}(:\d{2})?$/.test(String(start_time || "")) || !/^\d{2}:\d{2}(:\d{2})?$/.test(String(end_time || "")) || !Number.isInteger(durationHours) || durationHours < 1) {
    return res.status(400).json({ success: false, message: "Provide a valid facility_id, booking_date (YYYY-MM-DD), start_time, end_time, and duration." });
  }
  if (start_time >= end_time) return res.status(400).json({ success: false, message: "End time must be later than start time." });
  try {
    const [facilities] = await db.execute("SELECT id FROM facilities WHERE id = ? AND is_active = 1 AND status = 'available'", [facilityId]);
    if (!facilities.length) return res.status(404).json({ success: false, message: "Facility not found or inactive." });
    const overlapSql = "SELECT id FROM bookings WHERE facility_id = ? AND booking_date = ? AND status IN ('pending', 'confirmed') AND start_time < ? AND end_time > ? LIMIT 1";
    const [conflicts] = await db.execute(overlapSql, [facilityId, booking_date, end_time, start_time]);
    if (conflicts.length) return res.status(409).json({ success: false, message: "This facility is already booked for that time." });
    const bookingCode = "SC-" + randomBytes(5).toString("hex").toUpperCase();
    const sql = "INSERT INTO bookings (booking_code, user_id, facility_id, booking_date, start_time, end_time, duration, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')";
    const [result] = await db.execute(sql, [bookingCode, req.user.id, facilityId, booking_date, start_time, end_time, durationHours]);
    res.status(201).json({ success: true, message: "Booking created and awaiting confirmation.", data: { id: result.insertId, booking_code: bookingCode, status: "pending" } });
  } catch (error) {
    console.error("Create booking error:", error.message);
    res.status(500).json({ success: false, message: "Could not create the booking.", detail: error.message });
  }
});

app.patch("/api/bookings/:id/cancel", authenticate, async (req, res) => {
  try {
    const [result] = await db.execute("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'pending'", [req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Booking not found or cannot be cancelled." });
    res.json({ success: true, message: "Booking cancelled successfully." });
  } catch (error) {
    console.error("Cancel booking error:", error.message);
    res.status(500).json({ success: false, message: "Could not cancel the booking." });
  }
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, process.env.HOST || "127.0.0.1", () => console.log("Sport Campus server running at http://localhost:" + PORT));
