import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { storesData } from "../data/storesData";

const services = [
    { id: "general", name: "Bảo dưỡng tổng quát", price: 150000 },
    { id: "brake", name: "Kiểm tra, chỉnh phanh", price: 50000 },
    { id: "tire", name: "Vá, thay săm lốp", price: 80000 },
    { id: "chain", name: "Vệ sinh, tra dầu sên", price: 60000 },
    { id: "gear", name: "Chỉnh đề, sang số", price: 70000 },
];

const timeSlots = ["08:00", "09:30", "11:00", "14:00", "15:30", "17:00"];

function getTodayString() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return today.getFullYear() + "-" + month + "-" + day;
}

function Service() {
    const [searchParams] = useSearchParams();
    const [serviceId, setServiceId] = useState("");
    const [storeId, setStoreId] = useState(searchParams.get("store") || "");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [bookings, setBookings] = useState(() => {
        const saved = localStorage.getItem("serviceBookings");
        return saved ? JSON.parse(saved) : [];
    });

    const isSlotBooked = (slot) => {
        return bookings.some(booking => booking.storeId === Number(storeId) && booking.date === date && booking.time === slot);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setSuccess("");
        if (serviceId === "" || storeId === "" || date === "" || time === "" || name.trim() === "" || phone.trim() === "") {
            setError("Vui lòng điền đầy đủ thông tin đặt lịch");
            return;
        }
        if (phone.trim().length !== 10 || phone.trim()[0] !== "0" || isNaN(Number(phone.trim()))) {
            setError("Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0");
            return;
        }
        if (isSlotBooked(time)) {
            setError("Khung giờ này tại chi nhánh đã có lịch hẹn, vui lòng chọn giờ khác");
            return;
        }

        const service = services.find(item => item.id === serviceId);
        const store = storesData.find(item => item.id === Number(storeId));
        const newBooking = {
            id: Date.now(),
            serviceName: service.name,
            storeId: store.id,
            price: service.price,
            storeName: store.name,
            storeAddress: store.address,
            date: date,
            time: time,
            name: name.trim(),
            phone: phone.trim(),
        };
        const updatedBookings = [...bookings, newBooking];
        setBookings(updatedBookings);
        localStorage.setItem("serviceBookings", JSON.stringify(updatedBookings));

        setError("");
        setSuccess("Đặt lịch thành công! Hẹn gặp bạn lúc " + time + " ngày " + date.split("-").reverse().join("/") + " tại " + store.name);
        setServiceId("");
        setDate("");
        setTime("");
    };

    const cancelBooking = (bookingId) => {
        if (!window.confirm("Bạn có chắc muốn hủy lịch hẹn này?")) {
            return;
        }
        const updatedBookings = bookings.filter(booking => booking.id !== bookingId);
        setBookings(updatedBookings);
        localStorage.setItem("serviceBookings", JSON.stringify(updatedBookings));
    };

    const sortedBookings = [...bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return (
        <main className="container shop-page">
            <div className="section-head">
                <div>
                    <div className="eyebrow">Dịch vụ BikeTrend</div>
                    <h2>Đặt lịch bảo dưỡng xe</h2>
                </div>
                <p>Chọn dịch vụ, chi nhánh và thời gian phù hợp, kỹ thuật viên BikeTrend sẽ chuẩn bị sẵn khi bạn đến</p>
            </div>

            <form className="service-form" onSubmit={handleSubmit}>
                <div className="service-step">
                    <h3>1. Chọn dịch vụ</h3>
                    <div className="service-list">
                        {services.map(item => (
                            <label key={item.id} className={serviceId === item.id ? "active" : ""}>
                                <input
                                    type="radio"
                                    name="service"
                                    checked={serviceId === item.id}
                                    onChange={() => setServiceId(item.id)}
                                />
                                <span>{item.name}</span>
                                <strong>{item.price.toLocaleString("vi-VN")}đ</strong>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="service-step">
                    <h3>2. Chọn chi nhánh và thời gian</h3>
                    <div className="service-fields">
                        <label>
                            Chi nhánh
                            <select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                                <option value="">-- Chọn chi nhánh --</option>
                                {storesData.map(store => (
                                    <option key={store.id} value={store.id}>{store.name} ({store.city})</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Ngày hẹn
                            <input type="date" min={getTodayString()} value={date} onChange={(e) => setDate(e.target.value)} />
                        </label>
                    </div>
                    <div className="service-slots">
                        {timeSlots.map(slot => (
                            <button
                                key={slot}
                                type="button"
                                className={time === slot ? "active" : ""}
                                onClick={() => setTime(slot)}
                                disabled={isSlotBooked(slot)}
                            >
                                {slot}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="service-step">
                    <h3>3. Thông tin liên hệ</h3>
                    <div className="service-fields">
                        <label>
                            Họ và tên
                            <input type="text" placeholder="Nhập họ và tên" value={name} onChange={(e) => setName(e.target.value)} />
                        </label>
                        <label>
                            Số điện thoại
                            <input type="tel" placeholder="Nhập số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </label>
                    </div>
                </div>

                {error && <p className="service-error">{error}</p>}
                {success && <p className="service-success">{success}</p>}
                <button type="submit" className="button">Đặt lịch ngay <span>→</span></button>
            </form>

            <section className="service-bookings">
                <h3>Lịch hẹn của tôi ({bookings.length})</h3>
                {bookings.length === 0 ? (
                    <p className="service-empty">Bạn chưa có lịch hẹn nào.</p>
                ) : (
                    <div className="service-booking-list">
                        {sortedBookings.map(booking => (
                            <article className="service-booking" key={booking.id}>
                                <div>
                                    <span className={`service-badge ${booking.date >= getTodayString() ? "upcoming" : "past"}`}>
                                        {booking.date >= getTodayString() ? "Sắp tới" : "Đã qua"}
                                    </span>
                                    <h4>{booking.serviceName}</h4>
                                    <p>{booking.time} - {booking.date.split("-").reverse().join("/")} · {booking.storeName}</p>
                                    <p>{booking.name} · {booking.phone} · {booking.price.toLocaleString("vi-VN")}đ</p>
                                </div>
                                <button type="button" className="service-cancel" onClick={() => cancelBooking(booking.id)}>
                                    Hủy lịch
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Service;