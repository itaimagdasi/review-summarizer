import axios from "axios";


export type Review = {
   id: number;
   author: string;
   content: string;
   rating: number;
   createdAt: string;
};

export type GetRReviewsResponse = {
   summary: string | null;
   sentiment: string | null;
   reviews: Review[];
};

export type SummerizeResponse = {
   summary: string;
   sentiment: string;
};

export type CreateReviewInput = {
   author: string;
   rating: number;
   content: string;
};

export const reviewsApi = {
    fetchReviews(productId: number) {
        return axios.get<GetRReviewsResponse>(
         `/api/products/${productId}/reviews`
      ).then((res) => res.data);
    },

    summarizeReviews(productId: number) {
        return axios.post<SummerizeResponse>(
         `/api/products/${productId}/reviews/summarize`
      ).then((res) => res.data);
    },

    createReview(productId: number, data: CreateReviewInput) {
        return axios.post<{ review: Review }>(
            `/api/products/${productId}/reviews`,
            data
        ).then(r => r.data);
    }
}