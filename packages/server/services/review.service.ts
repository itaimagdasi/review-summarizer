import { reviewRepository } from "../repositories/review.repository";
import { llmClient } from "../llm/client";
import template from '../prompts/summarize-reviews.txt'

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

        let summary = text;
        let sentiment = '';
        try {
            const parsed = JSON.parse(text);
            summary = parsed.summary ?? text;
            sentiment = parsed.sentiment ?? '';
        } catch {
            // AI returned plain text — store as-is with no sentiment
        }

        await reviewRepository.storeReviewSummary(productId, summary, sentiment);
        return { summary, sentiment };
    }
}
