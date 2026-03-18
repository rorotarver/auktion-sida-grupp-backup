export interface Auction {
    id: number;
    name: string;
    price: number;
}

export type AuctionBidRequest = {
    customerId: number;
    amount: number;
}