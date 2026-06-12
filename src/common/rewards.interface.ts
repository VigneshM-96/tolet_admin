export interface RewardTicketResponse {
    _id: string;
    title: string;
    img: string;
    consumingStar: number;
    payAmount: number;
    android_product_id: string;
    android_product_name: string;
    ios_product_name: string;
    ios_product_id: string;
    getTickets: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    __v?: number;
}


export interface RewardTicketFormPayload {
    title: string;
    img: File | null;
    consumingStar: number;
    payAmount: number;
    getTickets: number;
    isActive: boolean;
    android_product_id: string;
    ios_product_id: string;
}