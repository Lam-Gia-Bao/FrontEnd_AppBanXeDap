import { getReviewSummary } from "../data/reviewsData";

function ProductRating({ productId }) {
    const summary = getReviewSummary(productId);
    const roundedAverage = Math.round(Number(summary.average));
    const stars = "★".repeat(roundedAverage) + "☆".repeat(5 - roundedAverage);
    const label = summary.count > 0
        ? `Đánh giá trung bình ${summary.average} trên 5 sao, ${summary.count} lượt đánh giá`
        : "Sản phẩm chưa có đánh giá";

    return (
        <span className="card-rating" aria-label={label} title={label}>
            <span className="card-rating-stars" aria-hidden="true">{stars}</span>
            <span className="card-rating-summary">
                {summary.count > 0 ? `${summary.average} (${summary.count} đánh giá)` : "Chưa có đánh giá"}
            </span>
        </span>
    );
}

export default ProductRating;
