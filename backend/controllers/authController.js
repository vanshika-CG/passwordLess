const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendOTP, verifyWidgetToken } = require('../services/msg91');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper to generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.register = async (req, res) => {
    try {
        const { name, email, mobile } = req.body;

        // Check if user already exists
        let user = await User.findOne({ mobile });
        if (user && user.isVerified) {
            return res.status(400).json({ message: 'Mobile number already registered' });
        }

        // Generate OTP
        const otp = generateOTP();
        const hashedOTP = await bcrypt.hash(otp, 10);

        // Save/Update OTP in DB
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
        await OTP.findOneAndUpdate(
            { mobile },
            { otp: hashedOTP, expiresAt },
            { upsert: true, new: true }
        );

        // Send OTP via MSG91
        console.log(`Registering: Sending ${otp} to ${mobile}`);
        await sendOTP(mobile, otp);

        res.status(200).json({ message: 'OTP sent successfully to ' + mobile });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Error in registration flow' });
    }
};

exports.verifyRegisterOTP = async (req, res) => {
    try {
        const { name, email, mobile, otp } = req.body;

        const otpRecord = await OTP.findOne({ mobile });
        if (!otpRecord) {
            return res.status(400).json({ message: 'OTP expired or not found' });
        }

        const isMatch = await bcrypt.compare(otp, otpRecord.otp);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Create user or update if already exists but not verified
        let user = await User.findOne({ mobile });
        if (!user) {
            user = new User({ name, email, mobile, isVerified: true });
        } else {
            user.name = name;
            user.email = email;
            user.isVerified = true;
        }
        await user.save();

        // Delete OTP record
        await OTP.deleteOne({ mobile });

        res.status(201).json({ message: 'User registered successfully', user });
    } catch (error) {
        console.error('Verify Register error:', error);
        res.status(500).json({ message: 'Error verifying OTP' });
    }
};

exports.login = async (req, res) => {
    try {
        const { mobile } = req.body;

        const user = await User.findOne({ mobile, isVerified: true });
        if (!user) {
            return res.status(404).json({ message: 'User not found. Please register first.' });
        }

        const otp = generateOTP();
        const hashedOTP = await bcrypt.hash(otp, 10);

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        await OTP.findOneAndUpdate(
            { mobile },
            { otp: hashedOTP, expiresAt },
            { upsert: true, new: true }
        );

        await sendOTP(mobile, otp);

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error in login flow' });
    }
};

exports.verifyLoginOTP = async (req, res) => {
    try {
        const { mobile, otp } = req.body;

        const otpRecord = await OTP.findOne({ mobile });
        if (!otpRecord) {
            return res.status(400).json({ message: 'OTP expired or not found' });
        }

        const isMatch = await bcrypt.compare(otp, otpRecord.otp);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        const user = await User.findOne({ mobile });

        // Generate JWT
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

        // Delete OTP record
        await OTP.deleteOne({ mobile });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, mobile: user.mobile }
        });
    } catch (error) {
        console.error('Verify Login error:', error);
        res.status(500).json({ message: 'Error verifying OTP' });
    }
};

exports.verifyWidget = async (req, res) => {
    try {
        const { name, email, mobile, accessToken, type, otp } = req.body;

        // Normalize mobile number
        const normalizedMobile = mobile.toString().trim().replace('+', '');
        const finalMobile = normalizedMobile.length === 10 ? '91' + normalizedMobile : normalizedMobile;

        console.log(`Backend Verification: ${finalMobile} (${type})`);
        console.log(`- AccessToken: ${accessToken ? accessToken.substring(0, 10) + '...' : 'NULL'}`);
        console.log(`- OTP String: ${otp || 'NULL'}`);

        // Verify with MSG91
        let verificationResult = await verifyWidgetToken(accessToken);
        console.log('Widget Verification Result:', JSON.stringify(verificationResult));

        // FALLBACK: If widget verification fails, try standard OTP verification
        if (!verificationResult || verificationResult.type === 'error' || verificationResult.status === 'error' || verificationResult.status === 'fail') {
            console.log('Widget verification failed. Attempting manual OTP verification fallback...');
            if (otp) {
                const { verifyOTPWithMSG91 } = require('../services/msg91');
                const manualResult = await verifyOTPWithMSG91(finalMobile, otp);
                console.log('Manual Verification Fallback Result:', JSON.stringify(manualResult));

                if (manualResult.type === 'success' || manualResult.status === 'success') {
                    verificationResult = { status: 'success', type: 'success' };
                } else {
                    let msg = 'Verification failed';
                    if (JSON.stringify(manualResult).includes('whitelisted')) {
                        msg = 'IP Error: Please check MSG91 whitelisting';
                    }
                    return res.status(400).json({
                        message: msg,
                        details: manualResult.message || manualResult
                    });
                }
            } else {
                return res.status(400).json({
                    message: 'Verification failed',
                    details: verificationResult?.message || 'AuthenticationFailure'
                });
            }
        }

        // Logic for register vs login
        if (type === 'register') {
            let user = await User.findOne({ mobile: finalMobile });
            if (!user) {
                user = new User({ name, email, mobile: finalMobile, isVerified: true });
            } else {
                user.name = name;
                user.email = email;
                user.isVerified = true;
            }
            await user.save();

            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
            return res.status(201).json({ message: 'User registered successfully', token, user });
        } else {
            const user = await User.findOne({ mobile: finalMobile, isVerified: true });
            if (!user) {
                return res.status(404).json({ message: 'User not found. Please register first.' });
            }

            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
            return res.status(200).json({ message: 'Login successful', token, user });
        }
    } catch (error) {
        console.error('Widget Verification error:', error);
        res.status(500).json({ message: 'Error in verification flow' });
    }
};

exports.checkMobile = async (req, res) => {
    try {
        const { mobile, type } = req.body;

        // Normalize mobile
        const normalizedMobile = mobile.toString().trim().replace('+', '');
        const finalMobile = normalizedMobile.length === 10 ? '91' + normalizedMobile : normalizedMobile;

        const user = await User.findOne({ mobile: finalMobile, isVerified: true });

        if (type === 'register') {
            if (user) {
                return res.status(400).json({
                    message: 'Number is already registered, please change number or try logging in'
                });
            }
        } else if (type === 'login') {
            if (!user) {
                return res.status(404).json({
                    message: 'Mobile number not registered. Please register first.'
                });
            }
        }

        res.status(200).json({ message: 'Proceed' });
    } catch (error) {
        console.error('Check Mobile error:', error);
        res.status(500).json({ message: 'Server error check mobile' });
    }
};
