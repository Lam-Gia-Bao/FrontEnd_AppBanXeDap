import { useState } from "react";
import { reviewsData } from "../data/reviewsData";

function ProductReviews({ productId }) {
    const storageKey = "bikeReviews_" + productId;
    const [reviews, setReviews] = useState(() => {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : (reviewsData[productId] || []);
    });

    const [name, setName] = useState("");
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        if (name.trim() === "" || comment.trim() === "") {
            setError("Vui lòng nhập tên và nội dung đánh giá");
            return;
        }
        const newReview = {
            name: name.trim(),
            rating: rating,
            comment: comment.trim(),
            date: new Date().toLocaleDateString("vi-VN"),
        };
        const updatedReviews = [newReview, ...reviews];
        setReviews(updatedReviews);
        localStorage.setItem(storageKey, JSON.stringify(updatedReviews));
        setName("");
        setRating(5);
        setComment("");
        setError("");
    };

    let total = 0;
    for (let i = 0; i < reviews.length; i++) {
        total += reviews[i].rating;
    }
    const average = reviews.length > 0 ? (total / reviews.length).toFixed(1) : 0;
    const roundStars = Math.round(average);

    return (
        <div className="review-box">
            <div className="detail-reviews">
                <strong>{average}/5</strong>
                <span className="detail-stars">{"★".repeat(roundStars)}{"☆".repeat(5 - roundStars)}</span>
                <p>Dựa trên {reviews.length} đánh giá từ khách hàng.</p>
            </div>

            {reviews.length === 0 ? (
                <p className="review-empty">Chưa có đánh giá nào cho sản phẩm này.</p>
            ) : (
                <div className="review-list">
                    {reviews.map((review, index) => (
                        <article className="review-item" key={index}>
                            <div className="review-item-top">
                                <strong>{review.name}</strong>
                                <span className="detail-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                            </div>
                            <small>{review.date}</small>
                            <p>{review.comment}</p>
                        </article>
                    ))}
                </div>
            )}

            <form className="review-form" onSubmit={handleSubmit}>
                <h3>Viết đánh giá của bạn</h3>
                <input type="text" placeholder="Tên của bạn" value={name} onChange={(e) => setName(e.target.value)} />
                <div className="review-stars-select">
                    {[1, 2, 3, 4, 5].map(star => (
                        <button type="button" key={star} className={star <= rating ? "active" : ""} onClick={() => setRating(star)}>
                            ★
                        </button>
                    ))}
                </div>
                <textarea rows="3" placeholder="Chia sẻ cảm nhận của bạn về sản phẩm" value={comment} onChange={(e) => setComment(e.target.value)} />
                {error && <p className="review-error">{error}</p>}
                <button type="submit" className="button">Gửi đánh giá</button>
            </form>
        </div>
    );
}

export default ProductReviews;