const colorMap: Record<string, string> = {
    'Highly Positive': 'bg-green-100 text-green-800',
    'Mostly Positive': 'bg-emerald-100 text-emerald-800',
    'Mixed': 'bg-yellow-100 text-yellow-800',
    'Mostly Negative': 'bg-orange-100 text-orange-800',
    'Highly Negative': 'bg-red-100 text-red-800',
};

const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
    const color = colorMap[sentiment] ?? 'bg-gray-100 text-gray-700';
    return (
        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${color}`}>
            {sentiment}
        </span>
    );
};

export default SentimentBadge;
