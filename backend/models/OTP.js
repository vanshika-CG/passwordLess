const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    mobile: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // This will help auto-delete but we'll also handle manually if needed
    }
}, { timestamps: true });

module.exports = mongoose.model('OTP', otpSchema);
