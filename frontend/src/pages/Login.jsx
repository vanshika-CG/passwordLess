import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useMsg91Widget from '../hooks/useMsg91Widget';
import { checkMobile } from '../api';

const Login = () => {
    const [mobile, setMobile] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { sendOtp } = useMsg91Widget();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!mobile) {
            setError('Mobile number is required');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Pre-check mobile number
            await checkMobile({ mobile, type: 'login' });

            const data = await sendOtp(mobile);
            const reqId = data.message;

            navigate('/verify-otp', {
                state: {
                    mobile,
                    type: 'login',
                    reqId
                }
            });
        } catch (err) {
            console.error('Login error:', err);
            const msg = err.response?.data?.message || 'Failed to send OTP. Please check the number.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Login</h1>
                <p className="subtitle">Welcome back! Please enter your mobile number</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Mobile Number</label>
                        <input
                            type="tel"
                            placeholder="91XXXXXXXXXX"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            required
                        />
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading ? <span className="loading-dots">Sending OTP</span> : 'Send OTP'}
                    </button>

                    <div className="link-text">
                        Don't have an account?
                        <Link to="/register">Register</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
