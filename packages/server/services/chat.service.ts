import { llmClient } from "../llm/client";
import { coversationRepository } from "../repositories/conversation.repository";
import instructions from '../prompts/chatbot.txt';



type ChatResponse = {
    id: string;
    message: string;
}

export const chatService = {
    async sendMessage(prompt: string, conversationId: string): Promise<ChatResponse>  {
         const response = await llmClient.generateText({
            model: 'gpt-4o-mini',
            prompt,
            instructions,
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