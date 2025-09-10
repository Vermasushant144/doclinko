import React from "react";
import "../index.css";

const Hero = () => {
  return (
    <section className="hero">
      {/* Left Section */}
      <div className="hero-left">
        <h1>The Professional Network for Medical Experts</h1>
        <p className="tagline">Connect. Learn. Grow.</p>

        <ul className="features-list">
          <li>✅ Connect with peers and mentors in your specialty</li>
          <li>✅ Access exclusive medical resources and case studies</li>
          <li>✅ Discover conferences and professional development opportunities</li>
          <li>✅ Explore career opportunities tailored to your expertise</li>
        </ul>

        <div className="hero-buttons">
          <button className="primary-btn">Join MedConnect Today</button>
          <button className="secondary-btn">Learn More</button>
        </div>
      </div>

      {/* Right Section */}
      <div className="hero-right">
        <div className="hero-box">
          {/* <span>👨‍⚕️👩‍⚕️</span> */}
          <img src="https://i.pinimg.com/1200x/68/08/24/68082430a7b423a0cfe19b037bb18466.jpg" alt="Doctor Icon" />
          <p>Medical professionals collaborating</p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
