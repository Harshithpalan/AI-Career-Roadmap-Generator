import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { Award, TrendingUp, CheckCircle, Clock, Target } from 'lucide-react';

function SkillTracker() {
  const { user } = useAuth();
  const [skills, setSkills] = useState({});
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [skillsRes, roadmapsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/skills/${user.id}`),
        fetch(`http://localhost:5000/api/roadmaps/${user.id}`)
      ]);

      const skillsData = await skillsRes.json();
      const roadmapsData = await roadmapsRes.json();

      setSkills(skillsData.skills);
      setRoadmaps(roadmapsData.roadmaps);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSkillProgress = async (skillName, level) => {
    try {
      await fetch(`http://localhost:5000/api/skills/${user.id}/${skillName}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, status: level >= 80 ? 'completed' : level > 0 ? 'in_progress' : 'not_started' })
      });

      setSkills(prev => ({
        ...prev,
        [skillName]: {
          ...prev[skillName],
          level,
          status: level >= 80 ? 'completed' : level > 0 ? 'in_progress' : 'not_started',
          lastUpdated: new Date().toISOString()
        }
      }));
    } catch (error) {
      console.error('Error updating skill:', error);
    }
  };

  const getFilteredSkills = () => {
    const allSkills = Object.entries(skills).map(([name, data]) => ({
      name,
      ...data
    }));

    switch (filter) {
      case 'completed':
        return allSkills.filter(s => s.level >= 80);
      case 'in_progress':
        return allSkills.filter(s => s.level > 0 && s.level < 80);
      case 'not_started':
        return allSkills.filter(s => s.level === 0);
      default:
        return allSkills;
    }
  };

  const getStats = () => {
    const total = Object.keys(skills).length;
    const completed = Object.values(skills).filter(s => s.level >= 80).length;
    const inProgress = Object.values(skills).filter(s => s.level > 0 && s.level < 80).length;
    const notStarted = Object.values(skills).filter(s => s.level === 0).length;
    return { total, completed, inProgress, notStarted };
  };

  const getSkillCategory = (skillName) => {
    for (const roadmap of roadmaps) {
      const skill = roadmap.skills?.find(s => s.name === skillName);
      if (skill) return skill.category;
    }
    return 'General';
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading skills...</p>
      </div>
    );
  }

  const stats = getStats();
  const filteredSkills = getFilteredSkills();

  return (
    <div className="skill-tracker">
      <div className="page-header">
        <h1>Skill Tracker</h1>
        <p>Monitor your progress across all learned skills</p>
      </div>

      <div className="stats-row">
        <div className="stat-card small">
          <div className="stat-icon blue">
            <Target size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Skills</span>
          </div>
        </div>
        <div className="stat-card small">
          <div className="stat-icon green">
            <CheckCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Mastered</span>
          </div>
        </div>
        <div className="stat-card small">
          <div className="stat-icon yellow">
            <TrendingUp size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
        <div className="stat-card small">
          <div className="stat-icon gray">
            <Clock size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.notStarted}</span>
            <span className="stat-label">Not Started</span>
          </div>
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-buttons">
          {[
            { value: 'all', label: 'All Skills' },
            { value: 'completed', label: 'Mastered' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'not_started', label: 'Not Started' }
          ].map((f) => (
            <button
              key={f.value}
              className={`filter-btn ${filter === f.value ? 'active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="skills-container">
        {filteredSkills.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No skills found</h3>
            <p>Create a roadmap to start tracking your skills</p>
          </div>
        ) : (
          <div className="skills-table">
            <div className="table-header">
              <span className="col-skill">Skill</span>
              <span className="col-category">Category</span>
              <span className="col-progress">Progress</span>
              <span className="col-status">Status</span>
              <span className="col-updated">Last Updated</span>
            </div>
            {filteredSkills.map((skill) => (
              <div key={skill.name} className="table-row">
                <span className="col-skill skill-name">{skill.name}</span>
                <span className="col-category">{getSkillCategory(skill.name)}</span>
                <div className="col-progress">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={skill.level}
                    onChange={(e) => updateSkillProgress(skill.name, parseInt(e.target.value))}
                    className="skill-slider"
                  />
                  <span className="skill-level">{skill.level}%</span>
                </div>
                <span className={`col-status status-badge ${skill.status}`}>
                  {skill.status === 'completed' ? 'Mastered' :
                   skill.status === 'in_progress' ? 'In Progress' : 'Not Started'}
                </span>
                <span className="col-updated">
                  {skill.lastUpdated ? new Date(skill.lastUpdated).toLocaleDateString() : '-'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="progress-overview">
        <h2>Overall Progress</h2>
        <div className="progress-bars">
          {roadmaps.map((roadmap) => (
            <div key={roadmap.id} className="progress-item">
              <div className="progress-label">
                <span>{roadmap.career}</span>
                <span>{roadmap.progress || 0}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${roadmap.progress || 0}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SkillTracker;
