import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import { testDataBaseConnection } from './data/mysql';


export const app = express();
app.use(cors());
const server = http.createServer(app);
export const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

// io.use(socketAuthMiddleware);

app.use(express.json());
app.use(express.static('public'));

// Registrera routes och sockets efter att app/io är initierade
require('./routes/auctionRoutes');
require('./routes/healthRoutes');
require('./sockets/auctionSocket');
require('./routes/authRoutes');


const PORT = process.env.LOCALHOST_PORT || 3000; // Använd LOCALHOST_PORT från .env eller default till 3000


testDataBaseConnection().then((isConnected) => {
  if (isConnected) {
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } else {
    console.error('Failed to connect to database. Server not started.');
  }
});
