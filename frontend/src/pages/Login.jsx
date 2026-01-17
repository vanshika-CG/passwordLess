import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { checkMobile } from '../api';
import useMsg91Widget from '../hooks/useMsg91Widget';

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
            // Step 1: Check if mobile number exists
            try {
                await checkMobile({ mobile, type: 'login' });
                
                // Step 2a: User exists -> Send OTP and go to Verify
                const data = await sendOtp(mobile);
                navigate('/verify-otp', {
                    state: { mobile, type: 'login', reqId: data.message }
                });
            } catch (err) {
                // Step 2b: User does NOT exist (404 from checkMobile) -> Redirect to Register
                if (err.response?.status === 404) {
                    navigate('/register', { state: { mobile } });
                } else {
                    throw err;
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Welcome</h1>
                <p className="subtitle">Enter your mobile number to continue</p>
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
                        {loading ? 'Processing...' : 'Continue'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;