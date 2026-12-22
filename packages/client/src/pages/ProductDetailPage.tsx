import { useParams, useNavigate } from 'react-router-dom';
import ReviewList from '../components/reviews/ReviewList';
import Chatbot from '../components/chat/Chatbot';

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const productId = Number(id);

    if (isNaN(productId)) return <p className="p-4 text-red-500">Invalid product.</p>;

    return (
        <div className="flex flex-col h-screen">
            <button
                onClick={() => navigate('/')}
                className="p-4 text-sm text-gray-500 hover:underline self-start"
            >
                ← Back to products
            </button>
            <div className="flex gap-6 px-4 pb-4 flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto">
                    <ReviewList productId={productId} />
                </div>
                <div className="flex-1 flex flex-col border rounded-xl p-4 shadow-sm">
                    <h2 className="text-lg font-semibold mb-3">Ask about this product</h2>
                    <Chatbot productId={productId} />
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;
