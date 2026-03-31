
export type Auction = {

    id: number,
    car_id: number,
    title: string,
    description: string,
    starting_price: number,
    current_price?: number;
    reserve_price: number,
    start_time: string,
    end_time: string,
    status: string,
    winner_customer_id: number | null;
    image_url: string | null;
    created_at: string,
}

