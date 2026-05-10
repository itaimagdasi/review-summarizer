import { useNavigate } from 'react-router-dom';
import StarRating from '../reviews/StarRating';
import type { Product } from '../../api/productsApi';

const ProductCard = ({ product }: { product: Product }) => {
    const navigate = useNavigate();

    return (
        <div
            onClick={() => navigate(`/products/${product.id}`)}
            className="border rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow"
        >
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
            <div className="mt-3 flex items-center justify-between">
                <span className="font-medium">${product.price.toFixed(2)}</span>
                <div className="flex items-center gap-2">
                    {product.averageRating !== null && (
                        <StarRating value={Math.round(product.averageRating)} />
                    )}
                    <span className="text-sm text-gray-500">({product.reviewCount})</span>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
