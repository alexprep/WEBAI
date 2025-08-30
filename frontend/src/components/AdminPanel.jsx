// frontend/src/components/AdminPanel.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPanel.css';

const AdminPanel = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states for new plan
  const [newPlan, setNewPlan] = useState({
    name: '',
    price: 0,
    credits: 0,
    features: ['']
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/admin/plans', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setPlans(data.plans);
    } catch (err) {
      setError('Failed to fetch plans');
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newPlan)
      });
      
      if (response.ok) {
        fetchPlans();
        setNewPlan({
          name: '',
          price: 0,
          credits: 0,
          features: ['']
        });
      }
    } catch (err) {
      setError('Failed to create plan');
    }
  };

  const handlePlanUpdate = async (planId, updatedPlan) => {
    try {
      const response = await fetch(`/api/admin/plans/${planId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updatedPlan)
      });
      
      if (response.ok) {
        fetchPlans();
      }
    } catch (err) {
      setError('Failed to update plan');
    }
  };

  const handlePlanDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) return;
    
    try {
      const response = await fetch(`/api/admin/plans/${planId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        fetchPlans();
      }
    } catch (err) {
      setError('Failed to delete plan');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="admin-panel">
      <h1>Admin Panel</h1>
      
      <section className="plans-management">
        <h2>Plans Management</h2>
        
        <form onSubmit={handlePlanSubmit} className="new-plan-form">
          <h3>Add New Plan</h3>
          <input
            type="text"
            placeholder="Plan Name"
            value={newPlan.name}
            onChange={e => setNewPlan({...newPlan, name: e.target.value})}
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={newPlan.price}
            onChange={e => setNewPlan({...newPlan, price: Number(e.target.value)})}
            required
          />
          <input
            type="number"
            placeholder="Credits"
            value={newPlan.credits}
            onChange={e => setNewPlan({...newPlan, credits: Number(e.target.value)})}
            required
          />
          <div className="features-list">
            {newPlan.features.map((feature, index) => (
              <div key={index} className="feature-input">
                <input
                  type="text"
                  placeholder="Feature"
                  value={feature}
                  onChange={e => {
                    const updatedFeatures = [...newPlan.features];
                    updatedFeatures[index] = e.target.value;
                    setNewPlan({...newPlan, features: updatedFeatures});
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const updatedFeatures = newPlan.features.filter((_, i) => i !== index);
                    setNewPlan({...newPlan, features: updatedFeatures});
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setNewPlan({
                ...newPlan,
                features: [...newPlan.features, '']
              })}
            >
              Add Feature
            </button>
          </div>
          <button type="submit">Create Plan</button>
        </form>

        <div className="existing-plans">
          <h3>Existing Plans</h3>
          {plans.map(plan => (
            <div key={plan._id} className="plan-card">
              <h4>{plan.name}</h4>
              <p>Price: ${plan.price}</p>
              <p>Credits: {plan.credits}</p>
              <ul>
                {plan.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
              <div className="plan-actions">
                <button onClick={() => handlePlanUpdate(plan._id, plan)}>Edit</button>
                <button onClick={() => handlePlanDelete(plan._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;
