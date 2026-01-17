// passwordless/frontend/src/hooks/useMsg91Widget.js
import { useEffect, useCallback, useRef } from 'react';

const useMsg91Widget = (onSuccess, onFailure) => {
    useEffect(() => {
        if (window.MSG91_INITIALIZED) return;

        const configuration = {
            widgetId: "3661706b7337363334373837",
            tokenAuth: "488506Tjr03soCxwm696a1f61P1",
            exposeMethods: true,
            success: (data) => {
                if (onSuccess) onSuccess(data);
            },
            failure: (error) => {
                console.error('Widget Failure:', JSON.stringify(error));
                if (onFailure) onFailure(error);
            },
        };

        const initializeWidget = () => {
            if (typeof window.initSendOTP === 'function' && !window.MSG91_INITIALIZED) {
                window.initSendOTP(configuration);
                window.MSG91_INITIALIZED = true;
            }
        };

        if (!document.getElementById("msg91-otp-script")) {
            const s = document.createElement('script');
            s.src = 'https://verify.msg91.com/otp-provider.js';
            s.id = "msg91-otp-script";
            s.async = true;
            s.onload = () => setTimeout(initializeWidget, 500);
            document.head.appendChild(s);
        }
    }, [onSuccess, onFailure]);

    const sendOtp = useCallback((identifier) => {
        return new Promise((resolve, reject) => {
            const attempt = (retries = 10) => {
                if (typeof window.sendOtp === 'function') {
                    let phone = identifier.toString().trim().replace('+', '');
                    if (phone.length === 10) phone = '91' + phone;
                    window.sendOtp(phone, (data) => resolve(data), (err) => reject(err));
                } else if (retries > 0) {
                    setTimeout(() => attempt(retries - 1), 1000);
                } else {
                    reject(new Error('Widget not ready'));
                }
            };
            attempt();
        });
    }, []);

    const verifyOtp = useCallback((otp, reqId) => {
        return new Promise((resolve, reject) => {
            if (window.verifyOtp) {
                window.verifyOtp(otp, (data) => resolve(data), (err) => reject(err), reqId);
            } else {
                reject(new Error('verifyOtp not available'));
            }
        });
    }, []);

    return { sendOtp, verifyOtp };
};

export default useMsg91Widget;