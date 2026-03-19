import { createContext } from "react";
import { Auction } from "../models/Auction";

type AuctionContextType = {
  auctions: Auction[];
  addAuction: (auctions: Omit<Auction, "id">) => void; // Behöver möjligtvis ändras
  removeAuction: (auctions: Auction) => void;
};

export const AuctionContext = createContext<AuctionContextType>({
    auctions: [],
    addAuction: () => {},
    removeAuction: () => {},
});