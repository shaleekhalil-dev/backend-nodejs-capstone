require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = 3060;

app.use(cors());
app.use(express.json());

const secondChanceRoutes = require('./routes/secondChanceItemsRoutes');
const searchRoutes = require('./routes/searchRoutes');
const authRoutes = require('./routes/authRoutes');

app.use('/api/secondchance/items', secondChanceRoutes);
app.use('/api/secondchance/search', searchRoutes);
app.use('/api/auth', authRoutes);

app.listen(port, () => console.log(`Server running on port ${port}`));
