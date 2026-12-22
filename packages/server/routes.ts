import express from 'express';
import { chatController } from './controllers/chat.controller';
import { reviewController } from './controllers/review.controller';
import { productController } from './controllers/product.controller';

const router = express.Router();

router.post('/api/chat', chatController.sendMessage);

router.get('/api/products', productController.getProducts);
router.get('/api/products/:id/reviews', reviewController.getReviews);
router.post('/api/products/:id/reviews', reviewController.createReview);
router.put('/api/products/:id/reviews/:reviewId', reviewController.updateReview);
router.delete('/api/products/:id/reviews/:reviewId', reviewController.deleteReview);
router.post('/api/products/:id/reviews/summarize', reviewController.summarizeReviews);


export default router;

