import { useState } from "react";

function ProductReviews({ productId }) {
    const storageKey = "bikeReviews_" + productId;
    const [reviews] = useState(() => {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : [];
    });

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
        </div>
    );
}

export default ProductReviews;