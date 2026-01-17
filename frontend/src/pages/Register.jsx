import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useMsg91Widget from '../hooks/useMsg91Widget';

const Register = () => {
    const location = useLocation();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: location.state?.mobile || '' // Prefill from Login page
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { sendOtp } = useMsg91Widget();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await sendOtp(formData.mobile);
            navigate('/verify-otp', {
                state: { ...formData, type: 'register', reqId: data.message }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Complete Profile</h1>
                <p className="subtitle">It looks like you're new here!</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" type="text" onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input name="email" type="email" onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Mobile Number</label>
                        <input name="mobile" type="tel" value={formData.mobile} readOnly />
                    </div>
                    {error && <div className="error-msg">{error}</div>}
                    <button type="submit" disabled={loading}>
                        {loading ? 'Sending OTP...' : 'Register & Verify'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Register;