import z from "zod";
import { reviewRepository } from "../repositories/review.repository";
import { llmClient } from "../llm/client";
import template from '../prompts/summarize-reviews.txt'

// Keep these labels in sync with prompts/summarize-reviews.txt
const summarySchema = z.object({
    summary: z.string().trim().min(1),
    sentiment: z.enum(['Highly Positive', 'Mostly Positive', 'Mixed', 'Mostly Negative', 'Highly Negative'])
});

type SummaryResult = { summary: string; sentiment: string };

export const reviewService = {

    async summarizeReviews(productId: number): Promise<SummaryResult> {
        const existing = await reviewRepository.getReviewSummary(productId);
        if (existing) {
            return { summary: existing.content, sentiment: existing.sentiment ?? '' };
        }

        const reviews = await reviewRepository.getReviews(productId, 10);
        const joinReviews = reviews.map(r => r.content).join('\n\n');
        const prompt = template.replace('{{reviews}}', joinReviews);

        const { text } = await llmClient.generateText({
            model: 'gpt-4.1',
            prompt,
            temperature: 0.2,
            maxTokens: 500
        });

        // Throws on malformed JSON or an unknown label, so invalid output is never stored
        const { summary, sentiment } = summarySchema.parse(JSON.parse(text));

        await reviewRepository.storeReviewSummary(productId, summary, sentiment);
        return { summary, sentiment };
    }
}
