import React from 'react';
import { 
  FaUsers, 
  FaGraduationCap, 
  FaStethoscope, 
  FaNetworkWired, 
  FaComments, 
  FaRocket, 
  FaHeart, 
  FaGlobe, 
  FaLightbulb, 
  FaHandshake, 
  FaChartLine, 
  FaBookOpen,
  FaUser
} from 'react-icons/fa';
import './About.css';

const About = () => {
  const features = [
    {
      icon: <FaUsers />,
      title: "Connect with Peers",
      description: "Build meaningful relationships with fellow medical students and professionals from around the world."
    },
    {
      icon: <FaGraduationCap />,
      title: "Learning Resources",
      description: "Access curated study materials, research papers, and educational content tailored for medical education."
    },
    {
      icon: <FaStethoscope />,
      title: "Clinical Insights",
      description: "Share case studies, clinical experiences, and get expert advice from practicing physicians."
    },
    {
      icon: <FaNetworkWired />,
      title: "Professional Network",
      description: "Expand your professional network with mentors, colleagues, and industry leaders."
    },
    {
      icon: <FaComments />,
      title: "Discussion Forums",
      description: "Engage in meaningful discussions about medical topics, research, and career development."
    },
    {
      icon: <FaRocket />,
      title: "Career Growth",
      description: "Discover opportunities, internships, and career paths in the medical field."
    }
  ];

  const stats = [
    { number: "10,000+", label: "Active Members" },
    { number: "50+", label: "Countries" },
    { number: "500+", label: "Medical Schools" },
    { number: "1M+", label: "Knowledge Shares" }
  ];

  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "Cardiology Resident, Harvard Medical School",
      content: "MedConnect has been instrumental in my medical journey. The platform helped me connect with mentors and peers who guided me through challenging rotations.",
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "Michael Chen",
      role: "3rd Year Medical Student, Stanford University",
      content: "The study groups and resource sharing on MedConnect have made my medical education so much more effective. I've learned from students worldwide.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "Dr. Emily Rodriguez",
      role: "Pediatric Surgeon, Mayo Clinic",
      content: "As a practicing physician, I love mentoring students through MedConnect. It's rewarding to share knowledge and guide the next generation of doctors.",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=150&q=80"
    }
  ];

  return (
    <div className="about-container">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>About MedConnect</h1>
            <p className="hero-subtitle">
              The Global Platform Connecting Medical Students & Professionals
            </p>
            <p className="hero-description">
              MedConnect is a revolutionary platform designed to bridge the gap between medical students 
              and healthcare professionals worldwide. We believe that collaboration, knowledge sharing, 
              and mentorship are the cornerstones of medical excellence.
            </p>
            <div className="hero-stats">
              {stats.map((stat, index) => (
                <div key={index} className="stat-item">
                  <span className="stat-number">{stat.number}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-illustration">
            <div className="illustration-container">
              <div className="medical-icon">
                <FaStethoscope />
              </div>
              <div className="network-lines">
                <div className="line line-1"></div>
                <div className="line line-2"></div>
                <div className="line line-3"></div>
              </div>
              <div className="floating-elements">
                <div className="element element-1"><FaUsers /></div>
                <div className="element element-2"><FaGraduationCap /></div>
                <div className="element element-3"><FaComments /></div>
                <div className="element element-4"><FaRocket /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="mission-content">
          <div className="mission-text">
            <h2>Our Mission</h2>
            <p>
              To create a global community where medical students and healthcare professionals can 
              connect, learn, and grow together. We're building the future of medical education 
              through technology, collaboration, and shared knowledge.
            </p>
            <div className="mission-values">
              <div className="value">
                <FaHeart className="value-icon" />
                <h3>Empathy</h3>
                <p>Understanding the challenges of medical education and practice</p>
              </div>
              <div className="value">
                <FaGlobe className="value-icon" />
                <h3>Global Reach</h3>
                <p>Connecting medical professionals across borders and cultures</p>
              </div>
              <div className="value">
                <FaLightbulb className="value-icon" />
                <h3>Innovation</h3>
                <p>Leveraging technology to enhance medical education</p>
              </div>
            </div>
          </div>
          <div className="mission-illustration">
            <div className="world-map">
              <div className="map-point point-1"></div>
              <div className="map-point point-2"></div>
              <div className="map-point point-3"></div>
              <div className="map-point point-4"></div>
              <div className="map-point point-5"></div>
              <div className="connection-line line-1"></div>
              <div className="connection-line line-2"></div>
              <div className="connection-line line-3"></div>
              <div className="connection-line line-4"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2>What Makes MedConnect Special</h2>
          <p>Discover the features that make our platform the preferred choice for medical professionals worldwide</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>Join thousands of medical professionals in just a few simple steps</p>
        </div>
        <div className="steps-container">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Create Your Profile</h3>
              <p>Set up your professional profile with your medical background, interests, and goals.</p>
            </div>
            <div className="step-illustration">
              <FaUser className="step-icon" />
            </div>
          </div>
          
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Connect & Network</h3>
              <p>Find and connect with peers, mentors, and professionals in your field of interest.</p>
            </div>
            <div className="step-illustration">
              <FaHandshake className="step-icon" />
            </div>
          </div>
          
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Share & Learn</h3>
              <p>Participate in discussions, share knowledge, and learn from the global medical community.</p>
            </div>
            <div className="step-illustration">
              <FaBookOpen className="step-icon" />
            </div>
          </div>
          
          <div className="step">
            <div className="step-number">4</div>
            <div className="step-content">
              <h3>Grow Your Career</h3>
              <p>Access opportunities, mentorship, and resources to advance your medical career.</p>
            </div>
            <div className="step-illustration">
              <FaChartLine className="step-icon" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2>What Our Community Says</h2>
          <p>Hear from medical students and professionals who are part of our growing community</p>
        </div>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="testimonial-content">
                <p>"{testimonial.content}"</p>
              </div>
              <div className="testimonial-author">
                <img src={testimonial.avatar} alt={testimonial.name} className="author-avatar" />
                <div className="author-info">
                  <h4>{testimonial.name}</h4>
                  <p>{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Join Our Community?</h2>
          <p>Start your journey with MedConnect today and connect with medical professionals worldwide</p>
          <div className="cta-buttons">
            <button className="cta-primary">Get Started</button>
            <button className="cta-secondary">Learn More</button>
          </div>
        </div>
        <div className="cta-illustration">
          <div className="cta-icon">
            <FaRocket />
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
