import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/button';
import StarRatingInput from './StarRatingInput';
import { reviewsApi, type Review, type ReviewInput } from './reviewsApi';

type Props = {
    productId: number;
    review?: Review;
    onSuccess: () => void;
    onCancel: () => void;
};

const ReviewForm = ({ productId, review, onSuccess, onCancel }: Props) => {
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, formState: { errors } } = useForm<ReviewInput>({
        defaultValues: {
            author: review?.author ?? '',
            rating: review?.rating ?? 0,
            content: review?.content ?? ''
        }
    });

    const mutation = useMutation({
        mutationFn: (data: ReviewInput) => review
            ? reviewsApi.updateReview(productId, review.id, data)
            : reviewsApi.createReview(productId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
            onSuccess();
        }
    });

    return (
        <form
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
            className="border rounded-xl p-4 mt-4 flex flex-col gap-4"
        >
            <h3 className="font-semibold text-lg">{review ? 'Edit Review' : 'Write a Review'}</h3>

            <div>
                <label className="text-sm font-medium">Your name</label>
                <input
                    {...register('author', {
                        required: 'Name is required',
                        minLength: { value: 2, message: 'At least 2 characters' }
                    })}
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm"
                    placeholder="e.g. John Smith"
                />
                {errors.author && (
                    <p className="text-red-500 text-xs mt-1">{errors.author.message}</p>
                )}
            </div>

            <div>
                <label className="text-sm font-medium">Rating</label>
                <div className="mt-1">
                    <Controller
                        name="rating"
                        control={control}
                        rules={{ validate: v => v >= 1 || 'Please select a rating' }}
                        render={({ field }) => (
                            <StarRatingInput value={field.value} onChange={field.onChange} />
                        )}
                    />
                </div>
                {errors.rating && (
                    <p className="text-red-500 text-xs mt-1">{errors.rating.message}</p>
                )}
            </div>

            <div>
                <label className="text-sm font-medium">Your review</label>
                <textarea
                    {...register('content', {
                        required: 'Review text is required',
                        minLength: { value: 10, message: 'At least 10 characters' }
                    })}
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm resize-none"
                    rows={4}
                    placeholder="Share your experience..."
                />
                {errors.content && (
                    <p className="text-red-500 text-xs mt-1">{errors.content.message}</p>
                )}
            </div>

            {mutation.isError && (
                <p className="text-red-500 text-sm">Something went wrong. Try again!</p>
            )}

            <div className="flex gap-2">
                <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Submitting...' : review ? 'Save Changes' : 'Submit Review'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </form>
    );
};

export default ReviewForm;
