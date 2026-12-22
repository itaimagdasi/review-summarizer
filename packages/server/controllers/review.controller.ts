import type { Request, Response } from 'express';
import z from 'zod';
import { reviewService } from '../services/review.service';
import { productRepository } from '../repositories/product.repository';
import { reviewRepository } from '../repositories/review.repository';

const reviewSchema = z.object({
    author: z.string('Author name must be at least 2 characters.')
        .trim()
        .min(2, 'Author name must be at least 2 characters.'),
    rating: z.int('Rating must be a whole number between 1 and 5.')
        .min(1, 'Rating must be a whole number between 1 and 5.')
        .max(5, 'Rating must be a whole number between 1 and 5.'),
    content: z.string('Review must be at least 10 characters.')
        .trim()
        .min(10, 'Review must be at least 10 characters.')
});

export const reviewController = {
    async getReviews(req: Request, res: Response) {
        const productId = Number(req.params.id);

        if(isNaN(productId)) {
            res.status(400).json({ error: 'Invalid product ID.' });
            return;
        }

        const product = await productRepository.getProduct(productId);
        if (!product) {
            res.status(404).json({ error: 'Product does not exist.' });
            return;
        }

        const reviews = await reviewRepository.getReviews(productId);
        const summaryData = await reviewRepository.getReviewSummary(productId);

        res.json({
            summary: summaryData?.content ?? null,
            sentiment: summaryData?.sentiment ?? null,
            reviews
        });
        },
        async summarizeReviews(req: Request, res: Response) {
            const productId = Number(req.params.id);
            if(isNaN(productId)) {
                res.status(400).json({ error: 'Invalid product ID.' });
                return;
            }

            const product = await productRepository.getProduct(productId);
            if (!product) {
                res.status(404).json({ error: 'Invalid product.' });
                return;
            }

            const reviews = await reviewRepository.getReviews(productId, 1); 
            if(!reviews.length) {
                res.status(404).json({ error: 'There are no reviews to summarize.' });
                return;
            }

            try {
                const { summary, sentiment } = await reviewService.summarizeReviews(productId);
                res.json({ summary, sentiment });
            } catch (error) {
                console.error(error);
                res.status(502).json({ error: 'Failed to generate a valid summary.' });
            }
        },

        async createReview(req: Request, res: Response) {
            const productId = Number(req.params.id);
            if (isNaN(productId)) {
                res.status(400).json({ error: 'Invalid product ID.' });
                return;
            }

            const product = await productRepository.getProduct(productId);
            if (!product) {
                res.status(404).json({ error: 'Product not found.' });
                return;
            }

            const parseResult = reviewSchema.safeParse(req.body);
            if (!parseResult.success) {
                res.status(400).json({ error: parseResult.error.issues[0]?.message });
                return;
            }

            const { author, rating, content } = parseResult.data;
            const review = await reviewRepository.createReview(productId, author, rating, content);
            await reviewRepository.deleteReviewSummary(productId);

            res.status(201).json({ review });
        },

        async updateReview(req: Request, res: Response) {
            const productId = Number(req.params.id);
            const reviewId = Number(req.params.reviewId);
            if (!Number.isInteger(productId) || !Number.isInteger(reviewId)) {
                res.status(400).json({ error: 'Invalid product or review ID.' });
                return;
            }

            const parseResult = reviewSchema.safeParse(req.body);
            if (!parseResult.success) {
                res.status(400).json({ error: parseResult.error.issues[0]?.message });
                return;
            }

            if (!(await reviewRepository.getReview(productId, reviewId))) {
                res.status(404).json({ error: 'Review not found.' });
                return;
            }

            const { author, rating, content } = parseResult.data;
            const review = await reviewRepository.updateReview(reviewId, author, rating, content);
            await reviewRepository.deleteReviewSummary(productId);

            res.json({ review });
        },

        async deleteReview(req: Request, res: Response) {
            const productId = Number(req.params.id);
            const reviewId = Number(req.params.reviewId);
            if (!Number.isInteger(productId) || !Number.isInteger(reviewId)) {
                res.status(400).json({ error: 'Invalid product or review ID.' });
                return;
            }

            if (!(await reviewRepository.getReview(productId, reviewId))) {
                res.status(404).json({ error: 'Review not found.' });
                return;
            }

            await reviewRepository.deleteReview(reviewId);
            await reviewRepository.deleteReviewSummary(productId);

            res.status(204).end();
        }
    }