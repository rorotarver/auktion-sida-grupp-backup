/*
  SOCKET CONTRACT — läs detta innan du jobbar i room.ts
  
  ANSLUTNING:
    const socket = io('http://localhost:3000', { auth: { token: yourToken }, query: { roomName: auctionId } });
    Klienten joinar automatiskt rätt rum vid connect.

  CLIENT → SERVER:
    socket.emit('placeBid', { amount: number, auctionId?: number })
    (auctionId hämtas automatiskt från roomName i query)

  SERVER → CLIENT (vid fel):
    socket.on('bidRefused', { error: string, minAcceptableBid?: number })

  SERVER → ALLA I RUMMET:
    socket.on('bidUpdated', {
      bid_id: number,
      auction_id: number,
      customer_id: number,
      customer_name: string,
      amount: number,
      created_at: string
    })
*/


import { Socket } from 'socket.io';
import { io } from '../server';
import { placeBid } from '../services/bidService';



interface PlaceBidPayload {
  auctionId?: number;
  amount: number;
}

// Hjälpfunktion för att extrahera auctionId från socketens query parameter "roomName"
function getAuctionIdFromSocket(socket: Socket): number | null {
  const rawRoomName = socket.handshake.query.roomName;
  const roomName = Array.isArray(rawRoomName) ? rawRoomName[0] : rawRoomName;
  if (typeof roomName !== 'string') {
    return null;
  }

  const auctionId = Number(roomName);
  return Number.isFinite(auctionId) ? auctionId : null;
}

// klient ansluter och joinar rum baserat på auctionId i query param "roomName"
io.on('connection', (socket: Socket) => {
  console.log('A user connected:', socket.id);

  // Försök hämta auctionId från socketens query och låt den join:a det rummet
  const auctionId = getAuctionIdFromSocket(socket);
  // Om det finns ett giltigt auctionId, låt socketen join:a det rummet
  if (auctionId !== null) {
    socket.join(String(auctionId));
  }
 // Nu lyssnar vi på "placeBid" event från klienten
  socket.on('placeBid', async (payload: PlaceBidPayload) => {
    const roomAuctionId = getAuctionIdFromSocket(socket);
    const requestAuctionId = Number(payload.auctionId ?? roomAuctionId);
<<<<<<< HEAD
    const customerId = 1; //Number((socket.data.userId));
    
=======
    const customerId = 1; // Number(socket.data.userId); * // Här skulle vi normalt hämta customerId från socket.data.userId som sattes i auth
>>>>>>> f069da24be3da66dc7b9741ef86e901110494a2d
    const amount = Number(payload.amount);
   // Validera att vi har giltiga nummer för auctionId, customerId och amount
    if (!Number.isFinite(requestAuctionId) || !Number.isFinite(customerId) || !Number.isFinite(amount)) {
      socket.emit('bidRefused', { error: 'Ogiltigt ID eller belopp' });
      return;
    }

    // Validera att socketen är i rätt rum för den auktion som budet gäller
    if (roomAuctionId !== null && roomAuctionId !== requestAuctionId) {
      socket.emit('bidRefused', { error: 'Socket är ansluten till fel room för denna auktion' });
      return;
    }

    // Försök placera budet och hantera resultatet
    try {
      const result = await placeBid(requestAuctionId, customerId, amount);
      if (!result.ok) {
        socket.emit('bidRefused', {
          error: result.error,
          minAcceptableBid: result.minAcceptableBid,
        });
        return;
      }
    // Om budet placerades framgångsrikt, skicka uppdateringen till alla i rummet
      io.to(String(requestAuctionId)).emit('bidUpdated', result.data);
    } catch (err) {
      console.error(err);
      socket.emit('bidRefused', { error: 'Kunde inte placera bud' });
    }
  });

  // Hantera frånkoppling
  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});