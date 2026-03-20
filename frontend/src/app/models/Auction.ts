export type Auction = {

    id: number,
    title: string,
    description: string,
    starting_price: number,
    reserve_price: number,
    start_time: string,
    end_time: string,
    status: string,
    winner_customer_id: number,
    created_at: string,
    
    /* "id": 1,
    "title": "Volvo V60 2019",
    "description": "Vardagsbil i gott skick",
    "starting_price": "120000.00",
    "reserve_price": "130000.00",
    "start_time": "2026-03-19T08:55:26.000Z",
    "end_time": "2026-03-24T08:55:26.000Z",
    "status": "active",
    "winner_customer_id": null,
    "created_at": "2026-03-19T08:55:26.000Z" */
}

// Vill göra om detta till type eller interface om det är möjligt