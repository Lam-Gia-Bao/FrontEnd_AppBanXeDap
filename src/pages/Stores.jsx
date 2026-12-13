import { useState } from "react";
import { Link } from "react-router-dom";
import { storesData } from "../data/storesData";

const cities = ["Tất cả", "Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ"];

function Stores() {
    const [selectedCity, setSelectedCity] = useState("Tất cả");

    const filteredStores = storesData.filter(store => {
        return selectedCity === "Tất cả" || store.city === selectedCity;
    });

    const currentHour = new Date().getHours();

    const isStoreOpen = (store) => {
        return currentHour >= store.openHour && currentHour < store.closeHour;
    };

    return (
        <main className="container shop-page">
            <div className="section-head">
                <div>
                    <div className="eyebrow">Ghé thăm BikeTrend</div>
                    <h2>Hệ thống cửa hàng</h2>
                </div>
                <p>Tìm chi nhánh gần bạn để xem xe trực tiếp, chạy thử và được tư vấn tận tình</p>
            </div>

            <div className="shop-categories">
                {cities.map(city => (
                    <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`shop-category-btn ${selectedCity === city ? "active" : ""}`}
                    >
                        {city}
                    </button>
                ))}
            </div>

            <div className="store-grid">
                {filteredStores.map(store => (
                    <article className="store-card" key={store.id}>
                        <span className={`store-status ${isStoreOpen(store) ? "open" : "closed"}`}>
                            {isStoreOpen(store) ? "Đang mở cửa" : "Đã đóng cửa"}
                        </span>
                        <h3>{store.name}</h3>
                        <p>{store.address}</p>
                        <p>Điện thoại: {store.phone}</p>
                        <p>Giờ mở cửa: {store.openHour}:00 - {store.closeHour}:00 hằng ngày</p>
                        <div className="store-actions">
                            <a href={`tel:${store.phone.replaceAll(" ", "")}`} className="store-call">Gọi ngay</a>
                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`} target="_blank" rel="noreferrer" className="store-map">
                                Xem bản đồ
                            </a>
                            <Link to={`/service?store=${store.id}`} className="store-book">Đặt lịch bảo dưỡng</Link>
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}

export default Stores;