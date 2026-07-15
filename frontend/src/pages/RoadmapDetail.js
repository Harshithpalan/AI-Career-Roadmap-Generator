import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { ArrowLeft, CheckCircle, Circle, Clock, BookOpen, Award, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';

function RoadmapDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [skills, setSkills] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedPhases, setExpandedPhases] = useState({});

  useEffect(() => {
    fetchRoadmap();
  }, [id]);

  const fetchRoadmap = async () => {
    try {
      const [roadmapRes, skillsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/roadmap/${id}`),
        fetch(`http://localhost:5000/api/skills/${user.id}`)
      ]);

      const roadmapData = await roadmapRes.json();
      const skillsData = await skillsRes.json();

      setRoadmap(roadmapData.roadmap);
      setSkills(skillsData.skills);
    } catch (error) {
      console.error('Error fetching roadmap:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePhase = (index) => {
    setExpandedPhases(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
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
          status: level >= 80 ? 'completed' : level > 0 ? 'in_progress' : 'not_started'
        }
      }));

      const totalSkills = roadmap.skills.length;
      const completedCount = roadmap.skills.filter(s => {
        const skillLevel = s.name === skillName ? level : (skills[s.name]?.level || 0);
        return skillLevel >= 80;
      }).length;
      
      await fetch(`http://localhost:5000/api/roadmap/${id}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: Math.round((completedCount / totalSkills) * 100) })
      });
    } catch (error) {
      console.error('Error updating skill:', error);
    }
  };

  const getSkillStatus = (skillName) => {
    return skills[skillName] || { level: 0, status: 'not_started' };
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading roadmap...</p>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="error-page">
        <h2>Roadmap not found</h2>
        <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="roadmap-detail">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="roadmap-header">
        <div className="roadmap-title">
          <h1>{roadmap.career}</h1>
          <div className="roadmap-badges">
            <span className={`level-badge ${roadmap.currentLevel}`}>{roadmap.currentLevel}</span>
            <span className="timeline-badge"><Clock size={14} /> {roadmap.timeline}</span>
          </div>
        </div>
        <div className="roadmap-progress-section">
          <div className="progress-ring">
            <svg viewBox="0 0 100 100">
              <circle className="progress-bg" cx="50" cy="50" r="45" />
              <circle 
                className="progress-fill-ring"
                cx="50" cy="50" r="45"
                style={{ strokeDasharray: `${roadmap.progress * 2.83} 283` }}
              />
            </svg>
            <span className="progress-percent">{roadmap.progress || 0}%</span>
          </div>
        </div>
      </div>

      <div className="roadmap-content">
        <div className="main-column">
          <div className="section-card">
            <h2><BookOpen size={20} /> Learning Phases</h2>
            <div className="phases-list">
              {roadmap.phases.map((phase, index) => (
                <div key={index} className="phase-card">
                  <div 
                    className="phase-header"
                    onClick={() => togglePhase(index)}
                  >
                    <div className="phase-info">
                      <span className="phase-number">Phase {index + 1}</span>
                      <h3>{phase.name}</h3>
                      <span className="phase-duration"><Clock size={14} /> {phase.duration}</span>
                    </div>
                    {expandedPhases[index] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                  {expandedPhases[index] && (
                    <div className="phase-content">
                      <div className="phase-skills">
                        <h4>Skills to Learn:</h4>
                        <div className="skill-tags">
                          {phase.skills.map((skill, i) => (
                            <span key={i} className="skill-tag">{skill}</span>
                          ))}
                        </div>
                      </div>
                      <div className="phase-milestones">
                        <h4>Milestones:</h4>
                        <ul>
                          {phase.milestones.map((milestone, i) => (
                            <li key={i}>{milestone}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="section-card">
            <h2><CheckCircle size={20} /> Skills Progress</h2>
            <div className="skills-grid">
              {roadmap.skills.map((skill, index) => {
                const skillStatus = getSkillStatus(skill.name);
                return (
                  <div key={index} className="skill-item">
                    <div className="skill-header">
                      <span className="skill-name">{skill.name}</span>
                      <span className={`priority-badge ${skill.priority}`}>{skill.priority}</span>
                    </div>
                    <div className="skill-category">{skill.category}</div>
                    <div className="skill-progress">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={skillStatus.level}
                        onChange={(e) => updateSkillProgress(skill.name, parseInt(e.target.value))}
                        className="skill-slider"
                      />
                      <span className="skill-level">{skillStatus.level}%</span>
                    </div>
                    <div className={`skill-status ${skillStatus.status}`}>
                      {skillStatus.status === 'completed' ? '✓ Mastered' : 
                       skillStatus.status === 'in_progress' ? '● In Progress' : '○ Not Started'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="side-column">
          <div className="section-card">
            <h2><Lightbulb size={20} /> Suggested Projects</h2>
            <div className="projects-list">
              {roadmap.projects.map((project, index) => (
                <div key={index} className="project-card">
                  <div className="project-header">
                    <span className={`difficulty-badge ${project.difficulty}`}>{project.difficulty}</span>
                  </div>
                  <h4>{project.name}</h4>
                  <p>{project.description}</p>
                  <div className="project-skills">
                    {project.skills.map((skill, i) => (
                      <span key={i} className="project-skill">{skill}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section-card">
            <h2><Award size={20} /> Certifications</h2>
            <div className="certifications-list">
              {roadmap.certifications.map((cert, index) => (
                <div key={index} className="cert-card">
                  <h4>{cert.name}</h4>
                  <div className="cert-meta">
                    <span className="cert-provider">{cert.provider}</span>
                    <span className="cert-duration"><Clock size={12} /> {cert.duration}</span>
                    <span className="cert-cost">{cert.cost}</span>
                  </div>
                  <span className={`difficulty-badge ${cert.difficulty}`}>{cert.difficulty}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoadmapDetail;
