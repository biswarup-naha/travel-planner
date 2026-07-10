export interface Train {
    number: string;
    name: string;
    departure: string;
    arrival: string;
    duration: string;
    from: string;
    to: string;
    price: string;
    class: string;
    runsOn: string;
}

export interface Todo {
    id: number;
    place_name: string;
    description: string | null;
    is_visited: boolean;
    created_at: string;
}

export interface TravelItinerary {
    id: string;
    selected_train_no: string;
    travel_date: string;
}