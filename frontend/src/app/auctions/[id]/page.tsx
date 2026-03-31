"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  fetchCustomers,
  getAuctionById,
  getBidsByAuction,
  type Customer,
} from "../../services/apiService";
import { Auction } from "../../models/Auction";
import { Bid } from "../../models/Bid";
import { io, Socket } from "socket.io-client";

let socket: Socket;

export default function AuctionDetail() {
  const params = useParams();
  const id = Number(params.id);

  const [auction, setAuction] = useState<Auction | null>(null);
  const [highestBid, setHighestBid] = useState<Bid | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (isNaN(id)) return;

    // Initiera socket
    socket = io("http://localhost:3001", { query: { roomName: id } });

    socket.on("connect", () => console.log("Socket connected:", socket.id));

    // När ett nytt bud kommer
    socket.on("bidUpdated", (bid: Bid) => {
      setHighestBid((prev) =>
        !prev || Number(bid.amount) > Number(prev.amount) ? bid : prev,
      );
    });

    socket.on("bidRefused", (err) => {
      console.error("Bud nekades:", err);
      alert(err.error);
    });

    // Hämta initial data
    const loadData = async () => {
      const [auctionData, bidsData, customerData] = await Promise.all([
        getAuctionById(id),
        getBidsByAuction(id),
        fetchCustomers(),
      ]);

      setAuction(auctionData);
      setCustomers(customerData);
      setSelectedCustomerId((current) => current ?? customerData[0]?.id ?? null);

      if (bidsData.length > 0) {
        const maxBid = bidsData.reduce(
          (max, b) => (Number(b.amount) > Number(max.amount) ? b : max),
          bidsData[0],
        );
        setHighestBid(maxBid);
      }
    };

    loadData();

    return () => {
      socket.disconnect();
      console.log("Socket disconnected");
    };
  }, [id]);

  const handleBid = () => {
    if (!socket) return;
    if (selectedCustomerId === null) {
      alert("Välj en kund innan du lägger bud.");
      return;
    }

    socket.emit("placeBid", {
      auctionId: id,
      customerId: selectedCustomerId,
      amount: Number(amount),
    });

    setAmount("");
  };

  if (!auction) return <p>Laddar auktion...</p>;

  return (
    <div>
      <h1>{auction.title}</h1>

      {/* Högsta bud */}
      <h2>Högsta bud:</h2>
      {highestBid ? (
        <p>{Number(highestBid.amount).toLocaleString("sv-SE")} kr</p>
      ) : (
        <p>Inga bud än</p>
      )}

      {/* Vem leder */}
      {highestBid && <p>{highestBid.customer_name} har det högsta budet!</p>}

      {/* Lägg bud */}
      <select
        value={selectedCustomerId ?? ""}
        onChange={(e) => setSelectedCustomerId(Number(e.target.value))}
      >
        {customers.length === 0 && <option value="">Inga kunder hittades</option>}
        {customers.map((customer) => (
          <option key={customer.id} value={customer.id}>
            {customer.first_name} {customer.last_name}
          </option>
        ))}
      </select>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Ditt bud"
      />
      <button onClick={handleBid}>Lägg bud</button>
    </div>
  );
}
