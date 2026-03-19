import { useEffect, useState } from "react";
import { AuctionContext } from "../contexts/AuctionContext";
import { Auction } from "../models/Auction";
import {
  addAuction,
  fetchAuctions,
  removeAuction,
} from "../services/apiService";

// Visa auktioner
export const AuctionApp = () => {
  const [auctions, setAuctions] = useState<Auction[]>([]);

  const add = async (auction: Omit<Auction, "id">) => {
    const newAuction = await addAuction(auction);

    setAuctions([newAuction, ...auctions]);
  };

  const remove = async (auction: Auction) => {
    await removeAuction(auction);

    const res = auctions.filter((item) => item.id !== auction.id);

    setAuctions(res);
  };

  useEffect(() => {
    const loadAuctions = async () => {
      const auctions = await fetchAuctions();

      // Sorterar produkterna från databasen så att senast tillagd hamnar överst
      setAuctions(auctions);
      console.log(auctions);
    };
    loadAuctions();
  }, []);

  return (
    <AuctionContext.Provider
      value={{ auctions: auctions, addAuction: add, removeAuction: remove }}
    ></AuctionContext.Provider>
  );
};
