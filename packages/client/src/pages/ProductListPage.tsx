import { useQuery } from '@tanstack/react-query';
import ProductCard from '../components/products/ProductCard';
import { productsApi } from '../api/productsApi';

const ProductListPage = () => {
    const { data, isLoading, isError } = useQuery({
        queryKey: ['products'],
        queryFn: productsApi.getProducts
    });

    if (isLoading) return <p className="p-6">Loading products...</p>;
    if (isError) return <p className="p-6 text-red-500">Could not load products. Try again!</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Products</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data?.products.map(p => (
                    <ProductCard key={p.id} product={p} />
                ))}
            </div>
        </div>
    );
};

export default ProductListPage;
