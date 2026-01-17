import React from 'react';

const Dashboard = ({ user, handleLogout }) => {
    return (
        <div className="container" style={{ display: 'block', paddingTop: '100px' }}>
           

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ marginBottom: '60px' }}>
                    <p className="subtitle" style={{ marginBottom: '10px' }}>Systems Online / {new Date().toLocaleDateString()}</p>
                    <h1 style={{ fontSize: '4rem' }}>Welcome, {user?.name || 'User'}</h1>
                    <p className="subtitle">Account ID: {user?.mobile || 'N/A'}</p>
                </div>

                <div className="dashboard-grid">
                    <div className="dash-card">
                        <div className="dash-value">Verified</div>
                    </div>
                    <div className="dash-card">
                        <div className="dash-label">Member Since</div>
                        <div className="dash-value">2026</div>
                    </div>
                    <div className="dash-card">
                        <div className="dash-label">Security Access</div>
                        <div className="dash-value">Level 01</div>
                    </div>
                </div>

                 <button onClick={handleLogout} className="logout-btn-nav">
                Logout
            </button>
            </div>
        </div>
    );
};

export default Dashboard;
