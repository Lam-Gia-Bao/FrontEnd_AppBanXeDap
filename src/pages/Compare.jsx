import { useState } from "react";
import { Link } from "react-router-dom";
import { productsData, specsData } from "../data/bikesData";
import { getProductPricing } from "../data/promotions";

function Compare() {
    const [compareIds, setCompareIds] = useState(() => {
        const saved = localStorage.getItem("compareBikes");
        return saved ? JSON.parse(saved) : [];
    });

    const compareProducts = productsData.filter(product => compareIds.includes(product.id));

    const emptySlots = [];
    for (let i = compareProducts.length; i < 3; i++) {
        emptySlots.push(i);
    }

    const removeFromCompare = (productId) => {
        const updatedList = compareIds.filter(id => id !== productId);
        setCompareIds(updatedList);
        localStorage.setItem("compareBikes", JSON.stringify(updatedList));
    };

    const clearCompare = () => {
        setCompareIds([]);
        localStorage.removeItem("compareBikes");
    };

    const getSpec = (product, key) => {
        const specs = specsData[product.category];
        return specs ? specs[key] : "—";
    };

    const addToCart = (product) => {
        const savedCart = JSON.parse(localStorage.getItem("bikeTrendCart") || "[]");
        const existingItem = savedCart.find(item => item.id === product.id);
        let updatedCart;
        if (existingItem) {
            updatedCart = savedCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
        } else {
            updatedCart = [...savedCart, { id: product.id, quantity: 1 }];
        }
        localStorage.setItem("bikeTrendCart", JSON.stringify(updatedCart));
        window.dispatchEvent(new Event("bikeTrendCartChanged"));
        window.dispatchEvent(new CustomEvent("bikeTrendCartAdded", {
            detail: { name: product.name, image: product.image, quantity: 1 },
        }));
    };

    let cheapestPrice = 0;
    for (let i = 0; i < compareProducts.length; i++) {
        const price = getProductPricing(compareProducts[i]).price;
        if (cheapestPrice === 0 || price < cheapestPrice) {
            cheapestPrice = price;
        }
    }

    return (
        <main className="container shop-page">
            <div className="section-head">
                <div>
                    <div className="eyebrow">Chọn xe dễ hơn</div>
                    <h2>So sánh sản phẩm ({compareProducts.length}/3)</h2>
                </div>
                {compareProducts.length > 0 && (
                    <button type="button" className="wishlist-clear-btn" onClick={clearCompare}>
                        Xóa tất cả
                    </button>
                )}
            </div>

            {compareProducts.length === 0 ? (
                <div className="shop-empty">
                    <p>Bạn chưa chọn sản phẩm nào để so sánh. Hãy bấm "+ So sánh" ở trang cửa hàng.</p>
                    <Link to="/shop" className="button">Đến cửa hàng <span>→</span></Link>
                </div>
            ) : (
                <div className="compare-table-wrap">
                    <table className="compare-table">
                        <tbody>
                        <tr>
                            <th>Sản phẩm</th>
                            {compareProducts.map(product => (
                                <td key={product.id}>
                                    <img src={product.image} alt={product.name} />
                                    <Link to={`/product/${product.id}`}><strong>{product.name}</strong></Link>
                                    <div className="compare-actions">
                                        <Link to={`/product/${product.id}`} className="compare-detail-link">Xem chi tiết →</Link>
                                        <button type="button" className="compare-cart-btn" onClick={() => addToCart(product)}>
                                            Thêm vào giỏ
                                        </button>
                                        <button type="button" className="compare-remove" onClick={() => removeFromCompare(product.id)}>
                                            Bỏ so sánh
                                        </button>
                                </div>
                                </td>
                            ))}

                            {emptySlots.map(slot => (
                                <td key={"empty-" + slot} rowSpan={8} className="compare-empty-cell">
                                    <Link to="/shop" className="compare-add">
                                        <span>+</span>
                                        Thêm sản phẩm
                                    </Link>
                                </td>
                            ))}
                        </tr>
                        <tr>
                            <th>Giá bán</th>
                            {compareProducts.map((product) => {
                                const pricing = getProductPricing(product);
                                return (
                                    <td key={product.id} className="compare-price">
                                        {pricing.priceFormatted}
                                        {pricing.discountPercent > 0 && <del>{pricing.originalPriceFormatted}</del>}
                                        {compareProducts.length > 1 && pricing.price === cheapestPrice && (
                                            <span className="compare-cheapest">Rẻ nhất</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                        <tr>
                            <th>Loại xe</th>
                            {compareProducts.map(product => <td key={product.id}>{product.category}</td>)}
                        </tr>
                        <tr>
                            <th>Đặc điểm</th>
                            {compareProducts.map(product => <td key={product.id}>{product.desc}</td>)}
                        </tr>
                        <tr>
                            <th>Khung xe</th>
                            {compareProducts.map(product => <td key={product.id}>{getSpec(product, "frame")}</td>)}
                        </tr>
                        <tr>
                            <th>Bộ truyền động</th>
                            {compareProducts.map(product => <td key={product.id}>{getSpec(product, "drive")}</td>)}
                        </tr>
                        <tr>
                            <th>Phanh</th>
                            {compareProducts.map(product => <td key={product.id}>{getSpec(product, "brake")}</td>)}
                        </tr>
                        <tr>
                            <th>Kích thước bánh</th>
                            {compareProducts.map(product => <td key={product.id}>{getSpec(product, "wheel")}</td>)}
                        </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}

export default Compare;