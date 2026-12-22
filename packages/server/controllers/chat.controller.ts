import type { Request, Response } from 'express';
import { chatService } from '../services/chat.service';
import { productRepository } from '../repositories/product.repository';
import z from 'zod';


const chatSchema = z.object({
    prompt: z.string()
        .trim()
        .min(1, "Prompt is required.")
        .max(1000, "Prompt is too long(max: 1000 characters)."),
    conversationId: z.string().uuid(),
    productId: z.number().int().positive()
});

export const chatController = {
    async sendMessage(req: Request, res: Response) {
        const parseResult = chatSchema.safeParse(req.body);

        if (!parseResult.success) {
            return res.status(400).json(parseResult.error.format());
            return;
        }


        try {
            const { prompt, conversationId, productId } = parseResult.data;

            const product = await productRepository.getProduct(productId);
            if (!product) {
                res.status(404).json({ error: 'Product does not exist.' });
                return;
            }

            const response = await chatService.sendMessage(prompt, conversationId, product);

            res.json({ message: response.message});
        } catch (error) {
            res.status(500).json({ error: 'Failed to generate a response.' });
        }
    }
}