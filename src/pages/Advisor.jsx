import { useState } from "react";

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

function Advisor() {
    const [purpose, setPurpose] = useState("city");
    const [budget, setBudget] = useState("5-10");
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
        if (!h || h < 130 || h > 210) {
            setError("Vui lòng nhập chiều cao hợp lệ từ 130cm đến 210cm");
            setResult(null);
            return;
        }
        setError("");
        setResult({ frameSize: getFrameSize(h) });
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
                </section>
            )}
        </main>
    );
}

export default Advisor;