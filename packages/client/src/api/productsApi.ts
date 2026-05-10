import axios from 'axios';

export type Product = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    reviewCount: number;
    averageRating: number | null;
};

export const productsApi = {
    getProducts() {
        return axios.get<{ products: Product[] }>('/api/products').then(r => r.data);
    }
};
