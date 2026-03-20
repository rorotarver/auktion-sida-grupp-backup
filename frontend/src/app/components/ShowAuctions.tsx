"use client";

import { useEffect, useState } from "react";
import { Auction } from "../models/Auction";
import { fetchAuctions } from "../services/apiService";

export const ShowAuctions = () => {
  const [auctions, setAuctions] = useState<Auction[]>([]);

  useEffect(() => {
    const loadAuctions = async () => {
      const auctions = await fetchAuctions();

      console.log(auctions);
      setAuctions(auctions);
    };
    loadAuctions();
  }, []);

  // Hämta auktioner här
  // Rendera i return med map
  return (
    <section>
      {auctions.map((a) => (
        <div key={a.id}>
          <h2>{a.title}</h2>
          <p>{a.description}</p>
          <p>{Number(a.starting_price).toLocaleString("sv-SE")} kr</p>
          <p>{new Date(a.end_time).toLocaleString("sv-SE")}</p>
        </div>
      ))}
    </section>
  );
};

// Glöm inte placera komponenten i page.tsx return
