import { useState, useRef, useEffect } from 'react';
import { HiSparkles } from 'react-icons/hi2';
import StarRating from './StarRating';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/button';
import ReviewSkeleton from './ReviewSkeleton';
import {
   type SummerizeResponse,
   type GetRReviewsResponse,
   reviewsApi,
} from './reviewsApi';
import SentimentBadge from './SentimentBadge';
import ReviewForm from './ReviewForm';

type Props = {
   productId: number;
};

const ReviewList = ({ productId }: Props) => {
   const [showForm, setShowForm] = useState(false);
   const [editingId, setEditingId] = useState<number | null>(null);
   const queryClient = useQueryClient();
   const formRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (showForm) {
         formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
   }, [showForm]);

   const summaryMutation = useMutation<SummerizeResponse>({
      mutationFn: () => reviewsApi.summarizeReviews(productId),
      onSuccess: (data) =>
         queryClient.setQueryData<GetRReviewsResponse>(
            ['reviews', productId],
            (old) => old && { ...old, ...data }
         ),
   });

   const deleteMutation = useMutation({
      mutationFn: (reviewId: number) =>
         reviewsApi.deleteReview(productId, reviewId),
      onSuccess: () =>
         queryClient.invalidateQueries({ queryKey: ['reviews', productId] }),
   });

   const handleDelete = (reviewId: number) => {
      if (window.confirm('Delete this review?')) {
         deleteMutation.mutate(reviewId);
      }
   };

   const reviewsQuery = useQuery<GetRReviewsResponse>({
      queryKey: ['reviews', productId],
      queryFn: () => reviewsApi.fetchReviews(productId),
   });

   if (reviewsQuery.isLoading) {
      return (
         <div className="flex flex-col gap-5">
            {[1, 2, 3].map((i) => (
               <ReviewSkeleton key={i} />
            ))}
         </div>
      );
   }

   if (reviewsQuery.isError) {
      return (
         <p className="text-red-500">Could not fetch the reviews. Try again!</p>
      );
   }

   const reviews = reviewsQuery.data?.reviews ?? [];
   const currentSummary = reviewsQuery.data?.summary;
   const currentSentiment = reviewsQuery.data?.sentiment;

   return (
      <div>
         <div className="mb-5">
            {currentSummary ? (
               <div>
                  {currentSentiment && <SentimentBadge sentiment={currentSentiment} />}
                  <p>{currentSummary}</p>
               </div>
            ) : reviews.length > 0 && (
               <div>
                  <Button
                     onClick={() => summaryMutation.mutate()}
                     className="cursor-pointer"
                     disabled={summaryMutation.isPending}
                  >
                     <HiSparkles />
                     Summarize
                  </Button>
                  {summaryMutation.isPending && (
                     <div className="py-3">
                        <ReviewSkeleton />
                     </div>
                  )}
                  {summaryMutation.isError && (
                     <p className="text-red-500">
                        Could not summarize reviews. Try again!
                     </p>
                  )}
               </div>
            )}
         </div>

         <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-lg">Customer Reviews</h2>
            {!showForm && (
               <Button variant="outline" onClick={() => setShowForm(true)}>
                  Write a Review
               </Button>
            )}
         </div>

         <div className="flex flex-col gap-5">
            {reviews.length === 0 && <p>No reviews yet.</p>}
            {deleteMutation.isError && (
               <p className="text-red-500">
                  Could not delete the review. Try again!
               </p>
            )}
            {reviews.map((review) => editingId === review.id ? (
               <ReviewForm
                  key={review.id}
                  productId={productId}
                  review={review}
                  onSuccess={() => setEditingId(null)}
                  onCancel={() => setEditingId(null)}
               />
            ) : (
               <div key={review.id}>
                  <div className="font-semibold">{review.author}</div>
                  <div>
                     <StarRating value={review.rating} />
                  </div>
                  <div className="py-2">{review.content}</div>
                  <div className="flex gap-2">
                     <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingId(review.id)}
                     >
                        Edit
                     </Button>
                     <Button
                        variant="destructive"
                        size="sm"
                        disabled={deleteMutation.isPending}
                        onClick={() => handleDelete(review.id)}
                     >
                        Delete
                     </Button>
                  </div>
               </div>
            ))}
         </div>

         {showForm && (
            <div ref={formRef}>
               <ReviewForm
                  productId={productId}
                  onSuccess={() => setShowForm(false)}
                  onCancel={() => setShowForm(false)}
               />
            </div>
         )}
      </div>
   );
};

export default ReviewList;
