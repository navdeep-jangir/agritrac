import React, { useState } from 'react';
import { Booking } from '@/types/database';
import { AgritracStore } from '@/lib/store';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { Star, X, CheckCircle, ThumbsUp } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReviewModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  booking,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    AgritracStore.addReview({
      booking_id: booking.id,
      tractor_id: booking.tractor_id,
      farmer_id: user.id,
      farmer_name: user.full_name,
      farmer_village: user.village,
      rating,
      comment: comment.trim() || (language === 'hi' ? 'बहुत अच्छा काम हुआ। समय पर पहुंचे।' : 'Great experience, on-time arrival and quality work.'),
    });

    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch {
      // Ignore if confetti fails
    }

    setSubmitted(true);
    setTimeout(() => {
      onSuccess();
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {language === 'hi' ? 'धन्यवाद! आपकी समीक्षा दर्ज हो गई।' : 'Thank You! Review Submitted.'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'आपकी प्रतिक्रिया से अन्य किसान भाइयों को सही फैसला लेने में मदद मिलेगी।' : 'Your feedback helps fellow farmers make informed decisions.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="inline-flex p-2.5 rounded-2xl bg-amber-50 text-amber-600 mb-2">
                <ThumbsUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {language === 'hi' ? 'काम और सेवा का अनुभव बताएं' : 'Rate Your Tractor Rental Experience'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {booking.tractor?.brand} {booking.tractor?.model} • {booking.work_date}
              </p>
            </div>

            {/* Star Selector */}
            <div className="text-center py-2 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-600 mb-2">
                {language === 'hi' ? 'रेटिंग चुनें (1 से 5 स्टार)' : 'Select Rating (1 to 5 Stars)'}
              </p>
              <div className="flex justify-center items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoverRating || rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="inline-block mt-2 text-xs font-extrabold text-amber-700">
                {rating === 5 ? (language === 'hi' ? 'उत्कृष्ट (5/5) 🌟' : 'Excellent (5/5)') :
                 rating === 4 ? (language === 'hi' ? 'बहुत अच्छा (4/5) 👍' : 'Very Good (4/5)') :
                 rating === 3 ? (language === 'hi' ? 'ठीक-ठाक (3/5)' : 'Average (3/5)') :
                 (language === 'hi' ? 'सुधार की जरूरत' : 'Needs Improvement')}
              </span>
            </div>

            {/* Comment Area */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'hi' ? 'अपनी टिप्पणी या सुझाव लिखें:' : 'Write your review or feedback:'}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'उदा. रोटावेटर से जुताई बहुत अच्छी हुई, ड्राइवर समय पर खेत पहुंच गया...'
                    : 'e.g. Driver arrived on time, plowing quality was excellent...'
                }
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-bold rounded-xl text-sm transition-colors shadow-md"
            >
              {language === 'hi' ? 'समीक्षा सबमिट करें' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
