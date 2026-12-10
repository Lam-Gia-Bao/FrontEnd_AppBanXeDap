import { useState } from "react";
import { Link } from "react-router-dom";
import { productsData } from "../data/bikesData";
import ProductRating from "../components/ProductRating.jsx";
import ProductPrice from "../components/ProductPrice.jsx";
import { getProductPricing } from "../data/promotions";

const purposes = [
    { value: "city", label: "Đi học, đi làm trong thành phố" },
    { value: "speed", label: "Tập thể thao, chạy tốc độ" },
    { value: "mountain", label: "Đi đường đồi núi, đường đất" },
    { value: "travel", label: "Đi xa, đi phượt nhiều ngày" },
    { value: "trick", label: "Biểu diễn, nhào lộn" },
    { value: "easy", label: "Đi nhẹ nhàng, không muốn tốn sức" },
];

const budgets = [
    { value: "under-5", label: "Dưới 5 triệu" },
    { value: "5-10", label: "Từ 5 - 10 triệu" },
    { value: "10-20", label: "Từ 10 - 20 triệu" },
    { value: "over-20", label: "Trên 20 triệu" },
];

const purposeCategories = {
    city: ["Xe thành phố", "Xe phổ thông", "Xe đạp gấp"],
    speed: ["Xe đua", "Xe fixed gear"],
    mountain: ["Xe địa hình"],
    travel: ["Xe touring", "Xe địa hình"],
    trick: ["Xe BMX"],
    easy: ["Xe đạp điện"],
};

function checkBudget(price, budget) {
    if (budget === "under-5") {
        return price < 5000000;
    }
    if (budget === "5-10") {
        return price >= 5000000 && price <= 10000000;
    }
    if (budget === "10-20") {
        return price > 10000000 && price <= 20000000;
    }
    return price > 20000000;
}

function Advisor() {
    const [purpose, setPurpose] = useState("");
    const [budget, setBudget] = useState("");
    const [height, setHeight] = useState("");
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const getFrameSize = (h) => {
        if (h < 160) {
            return "S (15 - 16 inch)";
        }
        if (h <= 175) {
            return "M (17 - 18 inch)";
        }
        return "L (19 - 20 inch)";
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const h = Number(height);
        if (purpose === "" || budget === "") {
            setError("Vui lòng chọn mục đích sử dụng và ngân sách");
            setResult(null);
            return;
        }
        if (!h || h < 130 || h > 210) {
            setError("Vui lòng nhập chiều cao hợp lệ từ 130cm đến 210cm");
            setResult(null);
            return;
        }
        setError("");
        const categories = purposeCategories[purpose];
        const matchedProducts = productsData.filter((product) =>
            categories.includes(product.category) && checkBudget(getProductPricing(product).price, budget)
        );
        setResult({ frameSize: getFrameSize(h), categories: categories, products: matchedProducts });
    };

    return (
        <main className="container shop-page">
            <div className="section-head">
                <div>
                    <div className="eyebrow">Công cụ hỗ trợ</div>
                    <h2>Tư vấn chọn xe đạp</h2>
                </div>
                <p>Trả lời 3 câu hỏi nhanh, BikeTrend sẽ gợi ý dòng xe và mẫu xe phù hợp với bạn</p>
            </div>

            <form className="advisor-form" onSubmit={handleSubmit}>
                <div className="advisor-question">
                    <h3>1. Bạn dùng xe chủ yếu để làm gì?</h3>
                    <div className="advisor-options">
                        {purposes.map(item => (
                            <label key={item.value} className={purpose === item.value ? "active" : ""}>
                                <input
                                    type="radio"
                                    name="purpose"
                                    checked={purpose === item.value}
                                    onChange={() => setPurpose(item.value)}
                                />
                                {item.label}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="advisor-question">
                    <h3>2. Ngân sách của bạn khoảng bao nhiêu?</h3>
                    <div className="advisor-options">
                        {budgets.map(item => (
                            <label key={item.value} className={budget === item.value ? "active" : ""}>
                                <input
                                    type="radio"
                                    name="budget"
                                    checked={budget === item.value}
                                    onChange={() => setBudget(item.value)}
                                />
                                {item.label}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="advisor-question">
                    <h3>3. Chiều cao của bạn (cm)?</h3>
                    <input
                        type="number"
                        className="advisor-height"
                        placeholder="Ví dụ: 168"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                    />
                </div>

                {error && <p className="advisor-error">{error}</p>}
                <button type="submit" className="button">Xem gợi ý <span>→</span></button>
            </form>

            {result && (
                <section className="advisor-result">
                    <div className="eyebrow">Kết quả tư vấn</div>
                    <h3>Cỡ khung phù hợp với bạn: {result.frameSize}</h3>
                    <p>Dòng xe nên chọn: <strong>{result.categories.join(", ")}</strong></p>
                    {result.products.length === 0 ? (
                        <p className="advisor-empty">
                            Chưa có mẫu xe nào thuộc dòng này trong tầm giá bạn chọn. Bạn thử chọn ngân sách khác hoặc{" "}
                            <Link to={`/shop?category=${result.categories[0]}`}>xem tất cả {result.categories[0]}</Link> nhé.
                        </p>
                    ) : (
                        <div className="product-grid advisor-products">
                            {result.products.map(product => (
                                <Link to={`/product/${product.id}`} key={product.id} className="product-card">
                                    <div className="product-photo">
                                        {product.badge && <span className="badge">{product.badge}</span>}
                                        <img src={product.image} alt={product.name} />
                                    </div>
                                    <div className="product-info">
                                        <h3>{product.name}</h3>
                                        <p>{product.desc}</p>
                                        <ProductRating productId={product.id} />
                                        <ProductPrice product={product} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}

export default Advisor;