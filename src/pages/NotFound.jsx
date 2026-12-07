import { Link } from "react-router-dom";

function NotFound() {
    return (
        <main className="support-page">
            <div className="container">
                <header className="support-header">
                    <div className="eyebrow">Lỗi 404</div>
                    <h1>Không tìm thấy trang</h1>
                    <p>Trang bạn đang tìm không tồn tại hoặc đã bị xóa. Hãy quay lại trang chủ hoặc ghé cửa hàng nhé!</p>
                    <Link className="button" to="/">Về trang chủ <span>→</span></Link>
                </header>
            </div>
        </main>
    );
}

export default NotFound;