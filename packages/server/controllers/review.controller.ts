import type { Request, Response } from 'express';
import { reviewService } from '../services/review.service';
import { productRepository } from '../repositories/product.repository';
import { reviewRepository } from '../repositories/review.repository';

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

            const { summary, sentiment } = await reviewService.summarizeReviews(productId);
            res.json({ summary, sentiment });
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

            const { author, rating, content } = req.body;

            if (!author || typeof author !== 'string' || author.trim().length < 2) {
                res.status(400).json({ error: 'Author name must be at least 2 characters.' });
                return;
            }
            if (!rating || !Number.isInteger(rating) || rating < 1 || rating > 5) {
                res.status(400).json({ error: 'Rating must be a whole number between 1 and 5.' });
                return;
            }
            if (!content || typeof content !== 'string' || content.trim().length < 10) {
                res.status(400).json({ error: 'Review must be at least 10 characters.' });
                return;
            }

            const review = await reviewRepository.createReview(productId, author.trim(), rating, content.trim());
            await reviewRepository.deleteReviewSummary(productId);

            res.status(201).json({ review });
        }
    }