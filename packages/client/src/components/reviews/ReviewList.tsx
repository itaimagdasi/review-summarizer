import { useState, useRef, useEffect } from 'react';
import { HiSparkles } from 'react-icons/hi2';
import StarRating from './StarRating';
import { useMutation, useQuery } from '@tanstack/react-query';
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
   const formRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (showForm) {
         formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
   }, [showForm]);

   const summaryMutation = useMutation<SummerizeResponse>({
      mutationFn: () => reviewsApi.summarizeReviews(productId),
   });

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

   if (!reviewsQuery.data?.reviews.length) {
      return null;
   }

   const currentSummary =
      reviewsQuery.data.summary || summaryMutation.data?.summary;

   const currentSentiment =
      reviewsQuery.data.sentiment || summaryMutation.data?.sentiment;

   return (
      <div>
         <div className="mb-5">
            {currentSummary ? (
               <div>
                  {currentSentiment && <SentimentBadge sentiment={currentSentiment} />}
                  <p>{currentSummary}</p>
               </div>
            ) : (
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
            {reviewsQuery.data?.reviews.map((review) => (
               <div key={review.id}>
                  <div className="font-semibold">{review.author}</div>
                  <div>
                     <StarRating value={review.rating} />
                  </div>
                  <div className="py-2">{review.content}</div>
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
