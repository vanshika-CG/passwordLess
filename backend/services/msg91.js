// passwordless/backend/services/msg91.js
const axios = require('axios');
require('dotenv').config();

// This MUST be the 488506AnYBDywDV1Z696a2001P1 key from your screenshot
const msg91AuthKey = process.env.MSG91_AUTH_KEY; 

exports.verifyWidgetToken = async (accessToken) => {
    if (!accessToken) return { status: 'error', message: 'AccessToken missing' };
    
    try {
        // Use the exact URL and format from the MSG91 Server Side Integration tab
        const response = await axios.post(
            'https://control.msg91.com/api/v5/widget/verifyAccessToken',
            { "access-token": accessToken },
            { 
                headers: { 
                    'authkey': msg91AuthKey, 
                    'Content-Type': 'application/json' 
                } 
            }
        );
        return response.data;
    } catch (err) {
        console.error('Backend Verification Error:', err.response?.data || err.message);
        return { status: 'error', message: 'Verification API failed', details: err.response?.data };
    }
};

// Standard fallback if the widget token fails
exports.verifyOTPWithMSG91 = async (mobile, otp) => {
    try {
        const response = await axios.get(`https://api.msg91.com/api/v5/otp/verify`, {
            params: { otp, mobile, authkey: msg91AuthKey }
        });
        return response.data;
    } catch (error) {
        return { type: 'error', message: error.message };
    }
};