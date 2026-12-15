const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');

const connectDB = require('./src/config/db');
const { initSocket } = require('./src/config/socket');
const itemRoutes = require('./src/routes/itemRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// the simple frontend
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/items', itemRoutes);

// api route not found
app.use('/api', (req, res, next) => {
  res.status(404);
  next(new Error('Route not found: ' + req.originalUrl));
});

app.use(errorHandler);

// Express + HTTP server + Socket.IO
const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log('Server running on port ' + PORT);
  });
});
