import { Auction } from "../models/Auction";


const API_URL = "http://localhost:3000/api/"; // Ändra till korrekt URL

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

// Lägger till auktion
export const addAuction = async (auction: Omit<Auction, "id">): Promise<Auction> => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(auction),
    });
    if (!response.ok) {
      throw new Error("Failed to add auction");
    }
    return await response.json();
  } catch (error) {
    console.error("Error adding auction:", error);
    throw error;
  }
};

// Tar bort produkt
export const removeAuction = async (auction: Auction): Promise<void> => {
    try {
        const response = await fetch(`${API_URL}/${auction.id}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            throw new Error("Failed to remove auction");
        }
        return;
    } catch (error) {
        console.error("Error removing auction:", error);
        throw error;
    }
};

// Hämta en auktion med id

// Uppdatera en auktion? När bud läggs?
// export const updateAuction