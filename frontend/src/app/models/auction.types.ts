export interface Auction {
    id: number;
    car_id: number;
    title: string;
    starting_price: number;
    status: string;
    image_url: string | null;
}

export interface AuctionCardProps {
    auction: Auction;
}