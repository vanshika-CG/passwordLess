import React from 'react';

const Dashboard = ({ user, handleLogout }) => {
    return (
        <div className="container" style={{ display: 'block', paddingTop: '100px' }}>
            <button onClick={handleLogout} className="logout-btn-nav">
                Logout
            </button>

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

                <div className="dash-card" style={{ marginTop: '30px', background: 'white', color: 'black' }}>
                    <div className="dash-label" style={{ color: '#666' }}>System Announcement</div>
                    <div className="dash-value" style={{ fontSize: '1.2rem', marginTop: '10px' }}>
                        The Monochrome UI upgrade has been successfully deployed.
                        Your session is secure and synchronized across all instances.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
