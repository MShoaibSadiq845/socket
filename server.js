import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({
  origin: [
    'https://chatfront-gamma.vercel.app', 
    'http://localhost:3000'
  ],
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [
      'https://chatfront-gamma.vercel.app',
      'http://localhost:3000'
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const users = [
  { id: '1', name: 'Ali Sadiq', status: 'online', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ali' },
  { id: '2', name: 'Usman Khan', status: 'online', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Usman' }
];

let messages = [
  // initial message from Usman (id: '2') to Ali (id: '1')
  { id: 'm1', senderId: '2', receiverId: '1', text: 'Hey! Progress kaisi chal rahi hai?', timestamp: '10:00 AM' }
];

app.get('/api/users', (req, res) => res.json(users));
app.get('/api/messages', (req, res) => res.json(messages));

io.on('connection', (socket) => {
  console.log('⚡ User connected:', socket.id);

  socket.on('send_message', (data) => {
    const newMessage = {
      id: Date.now().toString(),
      senderId: data.senderId,
      receiverId: data.receiverId, 
      text: data.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    messages.push(newMessage);
    io.emit('receive_message', newMessage);
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});