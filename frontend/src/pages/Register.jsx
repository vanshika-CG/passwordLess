import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useMsg91Widget from '../hooks/useMsg91Widget';
import { checkMobile } from '../api';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { sendOtp } = useMsg91Widget();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Pre-check mobile number
            await checkMobile({ mobile: formData.mobile, type: 'register' });

            // Use the MSG91 method to send OTP
            const data = await sendOtp(formData.mobile);
            const reqId = data.message; // MSG91 returns reqId as 'message'

            // Navigate to the verification page
            navigate('/verify-otp', {
                state: {
                    ...formData,
                    type: 'register',
                    reqId
                }
            });
        } catch (err) {
            console.error('Registration error:', err);
            const msg = err.response?.data?.message || 'Failed to send OTP. Please check the number.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Register</h1>
                <p className="subtitle">Create an account to get started</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            name="name"
                            type="text"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            name="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Mobile Number</label>
                        <input
                            name="mobile"
                            type="tel"
                            placeholder="91XXXXXXXXXX"
                            value={formData.mobile}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading ? <span className="loading-dots">Sending OTP</span> : 'Continue'}
                    </button>

                    <div className="link-text">
                        Already have an account?
                        <Link to="/login">Login</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
