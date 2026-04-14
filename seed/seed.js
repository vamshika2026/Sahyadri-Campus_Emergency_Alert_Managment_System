const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
require("dotenv").config({ path: "../.env" });

const User         = require("../models/User");
const Zone         = require("../models/Zone");
const Alert        = require("../models/Alert");
const Incident     = require("../models/Incident");
const Notification = require("../models/Notification");
const Log          = require("../models/Log");

async function seed() {
  await mongoose.connect("mongodb://localhost:27017/campus_alert_db");
  console.log("Connected. Clearing old data...");

  await Promise.all([
    User.deleteMany(), Zone.deleteMany(), Alert.deleteMany(),
    Incident.deleteMany(), Notification.deleteMany(), Log.deleteMany()
  ]);

  // Zones
  const zones = await Zone.insertMany([
    { zone_name: "Hostel Block A", zone_code: "HB-A", buildings: ["Block A1","Block A2"], capacity: 500, emergency_contacts: [{ name: "Ravi Kumar", phone: "9876543210", role: "Warden" }] },
    { zone_name: "Science Block",  zone_code: "SCI",  buildings: ["Physics Lab","Chem Lab","Bio Lab"], capacity: 300, emergency_contacts: [{ name: "Dr. Priya", phone: "9845612345", role: "Fire Marshal" }] },
    { zone_name: "Main Library",   zone_code: "LIB",  buildings: ["Main Library"], capacity: 400 },
    { zone_name: "Admin Block",    zone_code: "ADM",  buildings: ["Admin Office","Principal Office"], capacity: 150 }
  ]);

  // Users
  const pass = await bcrypt.hash("password123", 10);
  const users = await User.insertMany([
    { name: "Super Admin",   email: "admin@campus.edu",   password: pass, role: "admin",    department: "Administration", zone_ids: [zones[0]._id, zones[1]._id] },
    { name: "Arjun Sharma",  email: "arjun@campus.edu",   password: pass, role: "student",  department: "Computer Science", zone_ids: [zones[0]._id] },
    { name: "Meera Nair",    email: "meera@campus.edu",   password: pass, role: "student",  department: "Physics", zone_ids: [zones[1]._id] },
    { name: "Security Head", email: "security@campus.edu",password: pass, role: "security", department: "Security", zone_ids: zones.map(z => z._id) }
  ]);

  // Alert
  const alert = await Alert.create({
    alert_type: "fire", severity: "high",
    title: "Fire reported in Chemistry Lab",
    message: "A fire has been detected in the Chemistry Laboratory. All students and staff must evacuate immediately.",
    affected_zones: [zones[1]._id],
    status: "active", created_by: users[0]._id,
    broadcast_channels: ["sms","email","push"],
    instructions: ["Evacuate via staircase B","Do not use lifts","Assemble at Ground Floor Lawn"],
    issued_at: new Date()
  });

  // Incident
  const incident = await Incident.create({
    reported_by: users[2]._id, incident_type: "fire",
    description: "Smoke coming from chemistry lab shelf near fume hood.",
    location: { zone_id: zones[1]._id, building: "Chem Lab", floor: "2", room: "Lab 204" },
    linked_alert_id: alert._id, status: "escalated"
  });

  // Notifications
  await Notification.insertMany([
    { alert_id: alert._id, user_id: users[1]._id, channel: "email", status: "delivered", sent_at: new Date(), delivered_at: new Date() },
    { alert_id: alert._id, user_id: users[2]._id, channel: "sms",   status: "read",      sent_at: new Date(), delivered_at: new Date(), read_at: new Date() },
    { alert_id: alert._id, user_id: users[3]._id, channel: "push",  status: "sent",      sent_at: new Date() }
  ]);

  // Log
  await Log.create({ event_type: "alert_created", actor_id: users[0]._id, target_id: alert._id, target_collection: "alerts", details: { title: alert.title, severity: "high" } });

  console.log("Seed complete!");
  console.log("Admin login  → email: admin@campus.edu | password: password123");
  mongoose.disconnect();
}

seed().catch(console.error);