import { getProductPricing } from "../data/promotions";

function ProductPrice({ product, className = "price" }) {
    const pricing = getProductPricing(product);
    if (pricing.discountPercent === 0) {
        return <strong className={className}>{pricing.priceFormatted}</strong>;
    }

    return (
        <span className={`${className} product-price-display`}>
            <strong className="product-price-current">{pricing.priceFormatted}</strong>
            <del>{pricing.originalPriceFormatted}</del>
            <span className="product-price-discount">-{pricing.discountPercent}%</span>
        </span>
    );
}

export default ProductPrice;
