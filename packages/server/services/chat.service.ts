import type { Product } from "@prisma/client";
import { llmClient } from "../llm/client";
import { coversationRepository } from "../repositories/conversation.repository";
import { reviewRepository } from "../repositories/review.repository";
import instructions from '../prompts/chatbot.txt';



const MAX_REVIEWS = 30;

type ChatResponse = {
    id: string;
    message: string;
}

const buildInstructions = async (product: Product) => {
    const reviews = await reviewRepository.getReviews(product.id, MAX_REVIEWS);
    const context = {
        product: {
            name: product.name,
            description: product.description,
            price: product.price
        },
        reviews: reviews.map(({ author, rating, content }) => ({ author, rating, content }))
    };
    return `${instructions}\n\n${JSON.stringify(context)}`;
};

export const chatService = {
    async sendMessage(prompt: string, conversationId: string, product: Product): Promise<ChatResponse> {
         const response = await llmClient.generateText({
            model: 'gpt-4o-mini',
            prompt,
            instructions: await buildInstructions(product),
            temperature: 0.2,
            maxTokens: 200,
            previousResponseId: coversationRepository.getLastResponseId(conversationId)
        });

        coversationRepository.setLastResponseId(conversationId, response.id);

        return {
            id: response.id,
            message: response.text
        };
    }
}