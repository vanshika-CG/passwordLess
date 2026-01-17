import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import useMsg91Widget from '../hooks/useMsg91Widget';
import { verifyWidget } from '../api';

const VerifyOTP = ({ setUser }) => {
    const [otp, setOtp] = useState(['', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [timer, setTimer] = useState(30);

    const location = useLocation();
    const navigate = useNavigate();
    const inputRefs = [useRef(), useRef(), useRef(), useRef()];

    const { mobile, type, name, email, reqId } = location.state || {};
    const { verifyOtp, retryOtp } = useMsg91Widget();

    useEffect(() => {
        if (!mobile) {
            navigate('/register');
        }
    }, [mobile, navigate]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (index, value) => {
        if (isNaN(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);

        // Move to next input if value is entered
        if (value && index < 3) {
            inputRefs[index + 1].current.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Move to previous input on backspace if current is empty
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs[index - 1].current.focus();
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        const otpString = otp.join('');
        if (otpString.length !== 4) {
            setError('Please enter a 4-digit OTP');
            return;
        }

        setLoading(true);
        setError('');

        try {
            console.log('Verifying OTP:', otpString, 'with reqId:', reqId);

            // 1. Verify OTP using MSG91 Method
            const verifyResult = await verifyOtp(parseInt(otpString, 10), reqId);
            console.log('MSG91 verifyOtp result:', verifyResult);

            const widgetToken = typeof verifyResult === 'string' ? verifyResult : (verifyResult?.message || verifyResult);

            // 2. Finalize on backend
            const response = await verifyWidget({
                name,
                email,
                mobile,
                accessToken: widgetToken,
                otp: otpString,
                type
            });

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
            }
            localStorage.setItem('user', JSON.stringify(response.data.user));
            if (setUser) setUser(response.data.user);

            navigate('/');
        } catch (err) {
            console.error('Verification Error:', err);
            const detail = err.response?.data?.details;
            const detailStr = typeof detail === 'string' ? detail : JSON.stringify(detail);
            const msg = err.response?.data?.message || 'Verification failed';
            setError(`${msg}: ${detailStr || 'Unknown Error'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (timer > 0) return;
        setTimer(30);
        setError('');
        try {
            await retryOtp('11', reqId);
        } catch (err) {
            setError('Failed to resend OTP');
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Verify OTP</h1>
                <p className="subtitle">Sent to +{mobile}</p>

                <form onSubmit={handleSubmit}>
                    <div className="otp-inputs">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={inputRefs[index]}
                                type="text"
                                inputMode="numeric"
                                value={digit}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                maxLength={1}
                                required
                                autoFocus={index === 0}
                            />
                        ))}
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="timer">
                        {timer > 0 ? (
                            `Resend OTP in ${timer}s`
                        ) : (
                            <span className="resend-link" onClick={handleResend}>Resend OTP</span>
                        )}
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? <span className="loading-dots">Verifying</span> : 'Verify OTP'}
                    </button>

                    <div className="link-text">
                        <Link to={type === 'register' ? '/register' : '/login'}>Change Number</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VerifyOTP;
