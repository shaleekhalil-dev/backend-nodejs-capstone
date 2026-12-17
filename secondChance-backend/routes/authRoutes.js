const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

router.post('/register', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('users');
    const existingEmail = await collection.findOne({ email: req.body.email });
    if (existingEmail) return res.status(400).json({ error: 'Email already exists' });
    const salt = await bcryptjs.genSalt(10);
    const hash = await bcryptjs.hash(req.body.password, salt);
    const newUser = await collection.insertOne({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: hash,
      createdAt: new Date()
    });
    const authtoken = jwt.sign({ user: { id: newUser.insertedId } }, JWT_SECRET);
    res.json({ authtoken, email: req.body.email });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const user = await db.collection('users').findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const valid = await bcryptjs.compare(req.body.password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const authtoken = jwt.sign({ user: { id: user._id.toString() } }, JWT_SECRET);
    res.status(200).json({ authtoken, userName: user.firstName, userEmail: user.email });
  } catch (e) { next(e); }
});

router.put('/update', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const email = req.headers.email;
    const collection = db.collection('users');
    const user = await collection.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.firstName = req.body.name;
    user.updatedAt = new Date();
    await collection.findOneAndUpdate({ email }, { $set: user }, { returnDocument: 'after' });
    const authtoken = jwt.sign({ user: { id: user._id.toString() } }, JWT_SECRET);
    res.json({ authtoken });
  } catch (e) { next(e); }
});

module.exports = router;
