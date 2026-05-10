import { useState } from 'react';
import { FaStar, FaRegStar } from 'react-icons/fa';

type Props = {
    value: number;
    onChange: (rating: number) => void;
};

const StarRatingInput = ({ value, onChange }: Props) => {
    const [hovered, setHovered] = useState(0);
    const active = hovered || value;

    return (
        <div className="flex gap-1 text-yellow-500 cursor-pointer text-xl">
            {[1, 2, 3, 4, 5].map(star => (
                <span
                    key={star}
                    onClick={() => onChange(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                >
                    {star <= active ? <FaStar /> : <FaRegStar />}
                </span>
            ))}
        </div>
    );
};

export default StarRatingInput;
