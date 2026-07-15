import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { PlusCircle, TrendingUp, Award, BookOpen, ArrowRight, Clock, CheckCircle } from 'lucide-react';

function Dashboard() {
  const { user } = useAuth();
  const [roadmaps, setRoadmaps] = useState([]);
  const [overview, setOverview] = useState(null);
  const [suggestions, setSuggestions] = useState({ projects: [], certifications: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [roadmapsRes, overviewRes, suggestionsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/roadmaps/${user.id}`),
        fetch(`http://localhost:5000/api/progress/overview/${user.id}`),
        fetch(`http://localhost:5000/api/suggestions/${user.id}`)
      ]);

      const roadmapsData = await roadmapsRes.json();
      const overviewData = await overviewRes.json();
      const suggestionsData = await suggestionsRes.json();

      setRoadmaps(roadmapsData.roadmaps);
      setOverview(overviewData);
      setSuggestions(suggestionsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user.name}!</h1>
          <p>Continue your learning journey</p>
        </div>
        <Link to="/create-roadmap" className="btn btn-primary">
          <PlusCircle size={18} />
          New Roadmap
        </Link>
      </div>

      {overview && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{overview.totalRoadmaps}</span>
              <span className="stat-label">Active Roadmaps</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{overview.completedSkills}</span>
              <span className="stat-label">Skills Mastered</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{overview.inProgressSkills}</span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <Award size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{overview.overallProgress}%</span>
              <span className="stat-label">Overall Progress</span>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-content">
        <div className="main-section">
          <div className="section-header">
            <h2>Your Roadmaps</h2>
            <Link to="/create-roadmap" className="btn-link">View All</Link>
          </div>

          {roadmaps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <h3>No roadmaps yet</h3>
              <p>Create your first AI career roadmap to get started</p>
              <Link to="/create-roadmap" className="btn btn-primary">
                Create Roadmap
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="roadmaps-list">
              {roadmaps.slice(0, 3).map((roadmap) => (
                <Link to={`/roadmap/${roadmap.id}`} key={roadmap.id} className="roadmap-card">
                  <div className="roadmap-card-header">
                    <h3>{roadmap.career}</h3>
                    <span className={`level-badge ${roadmap.currentLevel}`}>
                      {roadmap.currentLevel}
                    </span>
                  </div>
                  <div className="roadmap-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${roadmap.progress || 0}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">{roadmap.progress || 0}% complete</span>
                  </div>
                  <div className="roadmap-meta">
                    <span><Clock size={14} /> {roadmap.timeline}</span>
                    <span><BookOpen size={14} /> {roadmap.skills?.length || 0} skills</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="side-section">
          {suggestions.projects.length > 0 && (
            <div className="suggestion-card">
              <h3>Suggested Projects</h3>
              <div className="suggestion-list">
                {suggestions.projects.map((project, index) => (
                  <div key={index} className="suggestion-item">
                    <span className={`difficulty-badge ${project.difficulty}`}>
                      {project.difficulty}
                    </span>
                    <span className="suggestion-name">{project.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {suggestions.certifications.length > 0 && (
            <div className="suggestion-card">
              <h3>Recommended Certifications</h3>
              <div className="suggestion-list">
                {suggestions.certifications.map((cert, index) => (
                  <div key={index} className="suggestion-item">
                    <span className="cert-provider">{cert.provider}</span>
                    <span className="suggestion-name">{cert.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {overview && overview.recentActivity.length > 0 && (
            <div className="suggestion-card">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {overview.recentActivity.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <span className="activity-title">{activity.roadmap}</span>
                    <span className="activity-progress">{activity.progress}% done</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
