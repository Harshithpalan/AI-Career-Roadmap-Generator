import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { Target, Zap, Clock, ArrowRight, Sparkles } from 'lucide-react';

function CreateRoadmap() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [selectedGoal, setSelectedGoal] = useState('');
  const [currentLevel, setCurrentLevel] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingGoals, setFetchingGoals] = useState(true);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/goals');
      const data = await response.json();
      setGoals(data.goals);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setFetchingGoals(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedGoal || !currentLevel) return;

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          goal: selectedGoal,
          currentLevel,
          timeframe
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate roadmap');
      }

      navigate(`/roadmap/${data.roadmap.id}`);
    } catch (error) {
      console.error('Error creating roadmap:', error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getGoalIcon = (goal) => {
    const icons = {
      'Machine Learning Engineer': '🤖',
      'Data Scientist': '📊',
      'Cloud Architect': '☁️',
      'Full Stack Developer': '💻',
      'DevOps Engineer': '⚙️',
      'AI Engineer': '🧠'
    };
    return icons[goal] || '🎯';
  };

  if (fetchingGoals) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading career options...</p>
      </div>
    );
  }

  return (
    <div className="create-roadmap">
      <div className="page-header">
        <h1>Create Your Roadmap</h1>
        <p>Let AI generate a personalized learning path for your career goals</p>
      </div>

      <form onSubmit={handleSubmit} className="roadmap-form">
        <div className="form-section">
          <div className="section-title">
            <Target size={24} />
            <h2>1. Choose Your Career Goal</h2>
          </div>
          <div className="goals-grid">
            {goals.map((goal) => (
              <button
                key={goal}
                type="button"
                className={`goal-card ${selectedGoal === goal ? 'selected' : ''}`}
                onClick={() => setSelectedGoal(goal)}
              >
                <span className="goal-icon">{getGoalIcon(goal)}</span>
                <span className="goal-name">{goal}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-section">
          <div className="section-title">
            <Zap size={24} />
            <h2>2. Your Current Level</h2>
          </div>
          <div className="levels-grid">
            {[
              { value: 'beginner', label: 'Beginner', description: 'New to tech or AI field' },
              { value: 'intermediate', label: 'Intermediate', description: '1-3 years of experience' },
              { value: 'advanced', label: 'Advanced', description: '3+ years of experience' }
            ].map((level) => (
              <button
                key={level.value}
                type="button"
                className={`level-card ${currentLevel === level.value ? 'selected' : ''}`}
                onClick={() => setCurrentLevel(level.value)}
              >
                <span className="level-label">{level.label}</span>
                <span className="level-description">{level.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-section">
          <div className="section-title">
            <Clock size={24} />
            <h2>3. Your Timeline (Optional)</h2>
          </div>
          <div className="timeline-grid">
            {[
              { value: 'short', label: 'Short', description: '3-6 months' },
              { value: 'medium', label: 'Medium', description: '6-12 months' },
              { value: 'long', label: 'Long', description: '12+ months' }
            ].map((time) => (
              <button
                key={time.value}
                type="button"
                className={`timeline-card ${timeframe === time.value ? 'selected' : ''}`}
                onClick={() => setTimeframe(time.value)}
              >
                <span className="timeline-label">{time.label}</span>
                <span className="timeline-description">{time.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={!selectedGoal || !currentLevel || loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Generate Roadmap
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateRoadmap;
