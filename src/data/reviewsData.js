export const reviewsData = {
    1: [
        { name: "Minh Tuấn", rating: 5, comment: "Xe chạy êm, leo dốc nhẹ nhàng. Giao hàng nhanh, đóng gói kỹ.", date: "20/11/2026" },
        { name: "Hoàng Nam", rating: 4, comment: "Xe tốt trong tầm giá, nhưng yên hơi cứng, mình phải thay yên mới.", date: "15/11/2026" }
    ],
    2: [
        { name: "Quốc Bảo", rating: 5, comment: "Phanh dầu ăn rất chắc, đi đường đất đỏ không lo trượt.", date: "22/11/2026" },
        { name: "Thanh Hằng", rating: 4, comment: "Xe đẹp, chắc chắn. Hơi nặng so với mình nhưng chạy quen thì ổn.", date: "10/11/2026" },
        { name: "Đức Anh", rating: 3, comment: "Xe ổn nhưng giao chậm hơn dự kiến 2 ngày.", date: "02/11/2026" }
    ],
    4: [
        { name: "Văn Lang", rating: 5, comment: "Lần đầu chạy xe đua, cảm giác tốc độ rất đã. Tư vấn nhiệt tình.", date: "18/11/2026" }
    ],
    5: [
        { name: "Trọng Hiếu", rating: 5, comment: "Khung carbon nhẹ thật sự, xách lên một tay được luôn.", date: "25/11/2026" },
        { name: "Phương Linh", rating: 4, comment: "Xe đẹp nhưng giá hơi cao, bù lại chất lượng rất tốt.", date: "12/11/2026" }
    ],
    10: [
        { name: "Ngọc Ánh", rating: 5, comment: "Đi làm mỗi ngày rất thoải mái, dáng ngồi thẳng không mỏi lưng.", date: "21/11/2026" },
        { name: "Hữu Phúc", rating: 4, comment: "Xe gọn nhẹ, dễ dắt lên chung cư.", date: "08/11/2026" }
    ],
    17: [
        { name: "Mai Anh", rating: 5, comment: "Gấp gọn bỏ vừa cốp ô tô, cuối tuần mang đi chơi rất tiện.", date: "19/11/2026" },
        { name: "Tiến Dũng", rating: 3, comment: "Bánh nhỏ nên đi đường xấu hơi xóc, đi trong phố thì ổn.", date: "05/11/2026" }
    ],
    22: [
        { name: "Thu Trang", rating: 5, comment: "Có trợ lực nên đi làm 10km không còn đổ mồ hôi nữa.", date: "23/11/2026" },
        { name: "Bá Khánh", rating: 4, comment: "Pin dùng được khoảng 45km, gần đúng như quảng cáo.", date: "14/11/2026" }
    ],
    25: [
        { name: "Chị Hạnh", rating: 5, comment: "Mua cho con đi học, xe chắc chắn, có giỏ và baga tiện lắm.", date: "24/11/2026" },
        { name: "Gia Huy", rating: 4, comment: "Giá rẻ mà chất lượng ổn, sơn đẹp.", date: "11/11/2026" }
    ],
    28: [
        { name: "Khánh Vy", rating: 5, comment: "Mũ nhẹ, thoáng, đội cả buổi không bị nóng đầu.", date: "26/11/2026" },
        { name: "Minh Khoa", rating: 2, comment: "Size M hơi rộng so với đầu mình, nên chọn kỹ size.", date: "09/11/2026" }
    ]
};

export function getReviewSummary(productId) {
    const saved = localStorage.getItem("bikeReviews_" + productId);
    const reviews = saved ? JSON.parse(saved) : (reviewsData[productId] || []);
    let total = 0;
    for (let i = 0; i < reviews.length; i++) {
        total += reviews[i].rating;
    }
    return {
        count: reviews.length,
        average: reviews.length > 0 ? (total / reviews.length).toFixed(1) : 0,
    };
}