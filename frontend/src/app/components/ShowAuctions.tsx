"use client";


import { useEffect, useState } from "react";
import { Auction } from "../models/auction.types";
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


  return (
    <section>
      {auctions.map((a) => (
        <div key={a.id}>
          <h2>{a.title}</h2>
          <p>{Number(a.starting_price).toLocaleString("sv-SE")} kr</p>
          <p>{a.status}</p>
        </div>
      ))}
    </section>
  );
};


