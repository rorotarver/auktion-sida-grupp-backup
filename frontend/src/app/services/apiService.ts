import { Auction } from "../models/auction.types";
import { Bid } from "../models/Bid";
import { PlaceBidResponse } from "../models/PlaceBidResponse";


export type Customer = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
};

const API_URL = "http://localhost:3000/api/auctions"; // Ändra till korrekt URL
const CUSTOMERS_URL = "http://localhost:3000/api/customers";

// Hämtar alla auktioner
export const fetchAuctions = async (): Promise<Auction[]> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Failed to fetch auctions");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching auctions:", error);
    throw error;
  }
};

// Hämta en auktion med id
export const getAuctionById = async (id: number) => {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch auction");
  }

  const data = await response.json();
  return data;
};

// Hämtar en auktions bud
export const getBidsByAuction = async (auctionId: number): Promise<Bid[]> => {
  const response = await fetch(
    `${API_URL}/${auctionId}/bids`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch bids");
  }

  const data = await response.json();
  return data;
};

export const fetchCustomers = async (): Promise<Customer[]> => {
  const response = await fetch(CUSTOMERS_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch customers");
  }

  return response.json();
};

// Skickar ett nytt bud
export const placeBid = async (
  id: number,
  bid: { customerId: number; amount: number }
): Promise<PlaceBidResponse> => {
  const response = await fetch(`${API_URL}/${id}/bids`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bid),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
};