import type { Request, Response } from 'express';
import { productRepository } from '../repositories/product.repository';

export const productController = {
    async getProducts(req: Request, res: Response) {
        const products = await productRepository.getProducts();
        const result = products.map(p => ({
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            reviewCount: p.reviews.length,
            averageRating: p.reviews.length
                ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
                : null
        }));
        res.json({ products: result });
    }
};
