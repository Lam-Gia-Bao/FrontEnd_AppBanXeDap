import { Link } from "react-router-dom";

const storyMilestones = [
    {
        title: "Khởi đầu từ một niềm tin",
        description: "BikeTrend tin rằng xe đạp có thể làm cho những hành trình thường ngày trở nên vui hơn, khỏe mạnh hơn và thân thiện hơn với môi trường.",
    },
    {
        title: "Lắng nghe người đạp xe",
        description: "Chúng tôi không ngừng tìm hiểu nhu cầu thực tế để mang đến những dòng xe và phụ kiện phù hợp với nhiều mục đích sử dụng.",
    },
    {
        title: "Đồng hành trên mọi hành trình",
        description: "BikeTrend tiếp tục hoàn thiện trải nghiệm mua sắm và dịch vụ, để mỗi khách hàng đều tự tin chọn chiếc xe dành riêng cho mình.",
    },
];

function About() {
    return (
        <main className="about-page">
            <section className="about-hero">
                <div className="container">
                    <div className="eyebrow">Về BikeTrend</div>
                    <h1>Sống xanh hơn,<br />đi xa hơn.</h1>
                    <p>
                        Mỗi hành trình đều có thể bắt đầu từ một lựa chọn giản dị.
                        BikeTrend đồng hành cùng bạn để việc di chuyển bằng xe đạp
                        trở thành niềm vui mỗi ngày.
                    </p>
                    <Link className="button" to="/categories">Khám phá các dòng xe <span>→</span></Link>
                </div>
            </section>

            <section className="section about-story">
                <div className="container about-story-layout">
                    <div className="about-story-image">
                        <img
                            src="https://images.unsplash.com/photo-1529422643029-d4585747aaf2?auto=format&fit=crop&w=1000&q=85"
                            alt="Người đạp xe trên hành trình ngoài trời"
                        />
                    </div>
                    <div className="about-story-copy">
                        <div className="eyebrow">Câu chuyện của chúng tôi</div>
                        <h2>Một chiếc xe tốt mở ra nhiều hành trình đẹp.</h2>
                        <p>
                            BikeTrend được xây dựng từ niềm tin rằng chiếc xe phù hợp
                            có thể thay đổi cách chúng ta trải nghiệm mỗi ngày. Từ
                            chuyến đi làm, buổi dạo phố đến những cung đường khám phá,
                            chúng tôi muốn giúp mọi người tìm thấy người bạn đồng hành
                            đáng tin cậy.
                        </p>
                        <p>
                            Với hơn 10 năm kinh nghiệm, BikeTrend luôn hướng đến những
                            sản phẩm bền bỉ, thiết kế đẹp và dịch vụ tận tâm — để bạn
                            an tâm bắt đầu hành trình theo cách của riêng mình.
                        </p>
                    </div>
                </div>
            </section>

            <section className="section about-history">
                <div className="container">
                    <div className="about-section-heading">
                        <div className="eyebrow">Hành trình BikeTrend</div>
                        <h2>Từ niềm tin đến những chuyến đi đáng nhớ</h2>
                        <p>
                            Lịch sử BikeTrend được viết nên qua từng lựa chọn, từng
                            trải nghiệm và sự tin tưởng của cộng đồng đạp xe.
                        </p>
                    </div>
                    <ol className="about-timeline">
                        {storyMilestones.map((milestone, index) => (
                            <li className="about-timeline-item" key={milestone.title}>
                                <span className="about-timeline-marker" aria-hidden="true">{index + 1}</span>
                                <div>
                                    <h3>{milestone.title}</h3>
                                    <p>{milestone.description}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="section about-values">
                <div className="container about-values-layout">
                    <div>
                        <div className="eyebrow">Điều chúng tôi theo đuổi</div>
                        <h2>Chọn xe phù hợp. Tận hưởng từng chặng đường.</h2>
                    </div>
                    <div className="about-values-list">
                        <article>
                            <h3>Chất lượng đáng tin</h3>
                            <p>Ưu tiên những sản phẩm đáp ứng nhu cầu sử dụng và đồng hành bền bỉ.</p>
                        </article>
                        <article>
                            <h3>Tư vấn chân thành</h3>
                            <p>Giúp bạn cân nhắc lựa chọn dựa trên mục đích và trải nghiệm mong muốn.</p>
                        </article>
                        <article>
                            <h3>Hành trình bền vững</h3>
                            <p>Khuyến khích lối sống năng động và những lựa chọn di chuyển thân thiện hơn.</p>
                        </article>
                    </div>
                </div>
            </section>

            <section className="about-cta">
                <div className="container">
                    <h2>Sẵn sàng cho hành trình tiếp theo?</h2>
                    <p>Khám phá các dòng xe và tìm người bạn đồng hành phù hợp.</p>
                    <Link className="button" to="/categories">Xem danh mục xe <span>→</span></Link>
                </div>
            </section>
        </main>
    );
}

export default About;
