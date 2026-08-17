import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, X } from 'lucide-react';

export default function ReviewForm({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim() || rating === 0 || !comment.trim()) return;
    onSubmit({ id: Date.now(), name: name.trim(), rating, comment: comment.trim(), role: 'Membre Talentrix' });
  };

  return (
    <div className="review-overlay" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <motion.div initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }} transition={{ duration: 0.3 }} className="review-modal">
        <button className="review-close" type="button" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="review-header">
          <span className="review-badge">Your experience</span>
          <h2 id="review-title">Share your feedback</h2>
          <p>Your feedback helps us improve the Talentrix experience.</p>
        </div>
        <form onSubmit={handleSubmit} className="review-form">
          <label htmlFor="review-name">Your name</label>
          <input id="review-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Sara El Amrani" autoComplete="name" required />
          <label>Your rating</label>
          <div className="rating-stars" onMouseLeave={() => setHoverRating(0)}>
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return <button key={star} type="button" aria-label={`${star} star${star > 1 ? 's' : ''}`} onMouseEnter={() => setHoverRating(star)} onFocus={() => setHoverRating(star)} onBlur={() => setHoverRating(0)} onClick={() => setRating(star)}><Star size={31} fill={active ? '#18a4b8' : 'transparent'} color={active ? '#18a4b8' : '#b8cbd0'} /></button>;
            })}
          </div>
          <span className="rating-label">{rating ? `${rating}/5` : 'Select une note'}</span>
          <label htmlFor="review-comment">Your review</label>
          <textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience with Talentrix..." rows={5} required />
          <button className="publish-review" type="submit">Publish mon avis <Send size={17} /></button>
        </form>
      </motion.div>
    </div>
  );
}
