import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { Target, TrendingUp, Award, Lightbulb, ArrowRight } from 'lucide-react';

function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Your AI Career Journey
            <span className="highlight"> Starts Here</span>
          </h1>
          <p className="hero-subtitle">
            Get a personalized roadmap to become an AI professional. Track your progress,
            discover projects, and earn certifications along the way.
          </p>
          <div className="hero-buttons">
            {user ? (
              <Link to="/create-roadmap" className="btn btn-primary btn-lg">
                Create Your Roadmap
                <ArrowRight size={20} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Start Free
                  <ArrowRight size={20} />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-card card-1">
            <Target size={24} />
            <span>Set Goals</span>
          </div>
          <div className="floating-card card-2">
            <TrendingUp size={24} />
            <span>Track Progress</span>
          </div>
          <div className="floating-card card-3">
            <Award size={24} />
            <span>Earn Skills</span>
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Everything You Need</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Target size={32} />
            </div>
            <h3>Personalized Roadmaps</h3>
            <p>AI-generated learning paths tailored to your goals, experience, and timeline.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <TrendingUp size={32} />
            </div>
            <h3>Skill Progress Tracking</h3>
            <p>Monitor your learning journey with visual progress indicators and milestones.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <Lightbulb size={32} />
            </div>
            <h3>Project Suggestions</h3>
            <p>Get hands-on project ideas matched to your current skill level and interests.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <Award size={32} />
            </div>
            <h3>Certification Guidance</h3>
            <p>Recommended certifications to validate your skills and boost your career.</p>
          </div>
        </div>
      </section>

      <section className="careers">
        <h2 className="section-title">Popular AI Career Paths</h2>
        <div className="careers-grid">
          {[
            { title: 'Machine Learning Engineer', icon: '🤖', description: 'Build and deploy ML models' },
            { title: 'Data Scientist', icon: '📊', description: 'Extract insights from data' },
            { title: 'AI Engineer', icon: '🧠', description: 'Create intelligent systems' },
            { title: 'Cloud Architect', icon: '☁️', description: 'Design cloud infrastructure' },
            { title: 'Full Stack Developer', icon: '💻', description: 'Build AI-powered apps' },
            { title: 'DevOps Engineer', icon: '⚙️', description: 'Deploy AI at scale' }
          ].map((career, index) => (
            <div key={index} className="career-card">
              <span className="career-icon">{career.icon}</span>
              <h3>{career.title}</h3>
              <p>{career.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <div className="cta-content">
          <h2>Ready to Start Your AI Journey?</h2>
          <p>Join thousands of learners building their AI careers</p>
          <Link to={user ? "/create-roadmap" : "/register"} className="btn btn-primary btn-lg">
            {user ? "Create Roadmap Now" : "Get Started Free"}
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
