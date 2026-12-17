const express = require('express');
const multer = require('multer');
const router = express.Router();
const connectToDatabase = require('../models/db');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images'),
  filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

router.get('/', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const items = await db.collection('secondChanceItems').find({}).toArray();
    res.json(items);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const item = await db.collection('secondChanceItems').findOne({ id: req.params.id });
    if (!item) return res.status(404).send("secondChanceItem not found");
    res.json(item);
  } catch (e) { next(e); }
});

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    let item = req.body;
    item.date_added = Math.floor(Date.now() / 1000);
    const result = await db.collection('secondChanceItems').insertOne(item);
    res.status(201).json(result);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const item = await db.collection('secondChanceItems').findOneAndDelete({ id: req.params.id });
    if (!item) return res.status(404).json({ error: "secondChanceItem not found" });
    res.json({ deleted: "success" });
  } catch (e) { next(e); }
});

module.exports = router;
