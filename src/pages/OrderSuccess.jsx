import { Link, useSearchParams } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { calculateVoucherDiscount, findVoucher, getProductPricing } from "../data/promotions";

function OrderSuccess() {
    const [searchParams] = useSearchParams();
    const fallbackProduct = productsData[0];
    const product = productsData.find((item) => item.id === Number(searchParams.get("product"))) || fallbackProduct;
    const quantity = Number(searchParams.get("quantity")) || 1;
    const pricing = getProductPricing(product);
    const subtotal = pricing.price * quantity;
    const originalSubtotal = pricing.originalPrice * quantity;
    const promotionSavings = originalSubtotal - subtotal;
    const voucher = findVoucher(searchParams.get("voucher") || "");
    const voucherSavings = calculateVoucherDiscount(voucher, subtotal);
    const total = subtotal - voucherSavings;
    const orderCode = "BT" + String(91339 + product.id).padStart(5, "0");
    const formattedSubtotal = `${subtotal.toLocaleString("vi-VN")}đ`;
    const formattedTotal = `${total.toLocaleString("vi-VN")}đ`;
    const formattedOriginalSubtotal = `${originalSubtotal.toLocaleString("vi-VN")}đ`;

    return (
        <main className="success-page">
            <section className="success-hero">
                <Link to="/" className="success-brand">
                    <span className="logo-mark" aria-hidden="true">⚙</span>
                    BikeTrend
                </Link>
                <div className="success-check" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                        <path d="m5 12.5 4.5 4.5L19 7" />
                    </svg>
                </div>
                <h1>Cảm ơn bạn đã đặt hàng</h1>
                <p>Đơn hàng của bạn đã được ghi nhận.<br />BikeTrend sẽ sớm liên hệ để xác nhận thông tin giao hàng.</p>
            </section>

            <div className="success-layout">
                <section className="success-order">
                    <div className="success-order-heading">
                        <div>
                            <span className="success-order-label">Mã đơn hàng</span>
                            <h2>#{orderCode}</h2>
                        </div>
                        <Link to={`/product/${product.id}`}>Xem sản phẩm <span aria-hidden="true">→</span></Link>
                    </div>
                    <div className="success-product">
                        <div className="success-product-image">
                            <img src={product.image} alt={product.name} />
                            <span>{quantity}</span>
                        </div>
                        <div className="success-product-info">
                            <strong>{product.name}</strong>
                            <small>{product.desc}</small>
                        </div>
                        <strong className="success-product-price">{formattedSubtotal}</strong>
                    </div>
                    <div className="success-costs">
                        <div>
                            <span>Khuyến mãi</span>
                            <strong>{promotionSavings > 0 ? `-${promotionSavings.toLocaleString("vi-VN")}đ` : "0đ"}</strong>
                        </div>
                        {voucher && <div><span>Voucher ({voucher.code})</span><strong>-{voucherSavings.toLocaleString("vi-VN")}đ</strong></div>}
                        <div><span>Tạm tính</span><strong>{formattedOriginalSubtotal}</strong></div>
                        <div><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
                        <div className="success-grand-total"><span>Tổng cộng</span><strong>{formattedTotal}</strong></div>
                    </div>
                </section>

                <aside className="success-sidebar">
                    <section className="success-customer">
                        <span className="success-customer-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="8" r="3.5" />
                                <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
                            </svg>
                        </span>
                        <h2>Tiếp theo là gì?</h2>
                        <p>Nhân viên BikeTrend sẽ liên hệ để xác nhận đơn hàng và thời gian giao dự kiến.</p>
                    </section>
                    <Link to="/shop" className="button success-home-button">Tiếp tục mua sắm <span>→</span></Link>
                    <Link to="/" className="success-back-home">Về trang chủ</Link>
                </aside>
            </div>
        </main>
    );
}

export default OrderSuccess;
