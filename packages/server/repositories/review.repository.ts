import { PrismaClient, type Review } from "@prisma/client";
import dayjs from "dayjs";


const prisma = new PrismaClient();
export const reviewRepository = {
    async getReviews(productId: number, limit?: number): Promise<Review[]> {
        
        return prisma.review.findMany({
        where: {productId},
        orderBy: { createdAt: 'desc' },
        take: limit
    
    });
    },

    storeReviewSummary(productId: number, summary: string, sentiment: string) {
        const now = new Date();
        const expiresAt = dayjs().add(7, 'days').toDate();
        const data = {
            content: summary,
            sentiment,
            expiresAt,
            generatedAt: now,
            productId
        };
        return prisma.summary.upsert({
            where: { productId },
            create: data,
            update: data
        });
    },

    async getReviewSummary(productId: number): Promise<{ content: string; sentiment: string | null } | null> {
        const summary = await prisma.summary.findFirst({
            where: {
                AND: [
                    { productId },
                    { expiresAt: { gt: new Date() } }
                ]
            },
        });
        return summary ? { content: summary.content, sentiment: summary.sentiment } : null;
    },

    createReview(productId: number, author: string, rating: number, content: string) {
        return prisma.review.create({
            data: { productId, author, rating, content }
        });
    },

    getReview(productId: number, reviewId: number) {
        return prisma.review.findFirst({
            where: { id: reviewId, productId }
        });
    },

    updateReview(reviewId: number, author: string, rating: number, content: string) {
        return prisma.review.update({
            where: { id: reviewId },
            data: { author, rating, content }
        });
    },

    deleteReview(reviewId: number) {
        return prisma.review.delete({
            where: { id: reviewId }
        });
    },

    deleteReviewSummary(productId: number) {
        return prisma.summary.deleteMany({
            where: { productId }
        });
    }
}