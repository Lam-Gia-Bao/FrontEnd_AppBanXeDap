import { Link } from "react-router-dom";
import { useState } from "react";

function Footer() {
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (event) => {
        event.preventDefault();
        setSubscribed(true);
        setEmail("");
    };
    return (
        <footer id="footer">
            <div className="container">
                <div className="footer-main">
                    <div>
                        <a className="logo" href="#home">
                            <span className="logo-mark">⚙</span>BikeTrend
                        </a>
                        <p>Đạp theo cách của bạn. Cùng BikeTrend tạo nên những hành trình đáng nhớ.</p>
                    </div>

                    <div>
                        <h4>Khám phá</h4>
                        <ul>
                            <li><Link to="/shop?category=Xe địa hình">Xe địa hình</Link></li>
                            <li><Link to="/shop?category=Xe đua">Xe đua</Link></li>
                            <li><Link to="/shop?category=Xe đạp điện">Xe đạp điện</Link></li>
                            <li><Link to="/shop?category=Phụ kiện">Phụ kiện</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4>Hỗ trợ</h4>
                        <ul>
                            <li><Link to="/shipping-policy">Chính sách giao hàng</Link></li>
                            <li><Link to="/returns-warranty">Đổi trả & bảo hành</Link></li>
                            <li><Link to="/faq">Câu hỏi thường gặp</Link></li>
                            <li><Link to="/contact">Liên hệ</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4>Nhận tin từ BikeTrend</h4>
                        <p>Đăng ký để nhận ưu đãi và cảm hứng đạp xe mới nhất.</p>
                        <form className="footer-subscribe" onSubmit={handleSubscribe}>
                            <input
                                type="email"
                                placeholder="Email của bạn"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                            <button className="button" type="submit">Đăng ký</button>
                        </form>
                        {subscribed && <p className="footer-subscribe-ok">Cảm ơn bạn đã đăng ký nhận tin!</p>}
                    </div>
                </div>

                <div className="copyright">
                    <span>© 2026 BikeTrend. Giữ mọi quyền.</span>
                    <span>Đồng hành trên mọi hành trình.</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;