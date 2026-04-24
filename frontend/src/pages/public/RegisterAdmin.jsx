import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Shield } from 'lucide-react';

const RegisterAdmin = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'COORDINATOR',
        departmentName: ''
    });
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/register', formData);
            toast.success(res.data?.message || 'Registration successful. Check email for OTP.');
            setStep(2);
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.response?.data || 'Failed to register';
            
            if (typeof errorMsg === 'object') {
                Object.values(errorMsg).forEach(msg => toast.error(msg));
            } else {
                toast.error(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/verify-otp', {
                email: formData.email,
                otp: otp
            });
            toast.success(res.data?.message || 'Email verified successfully!');
            navigate('/login');
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.response?.data || 'Invalid OTP';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '40px auto' }}>
            <div className="card">
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <Shield size={48} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Create Account</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Register as a Coordinator or Staff Manager</p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Username</label>
                            <input
                                type="text"
                                name="username"
                                className="form-input"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Role</label>
                            <select
                                name="role"
                                className="form-input"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="COORDINATOR">Coordinator</option>
                                <option value="CANTEEN_MANAGER">Canteen Manager</option>
                            </select>
                        </div>

                        {formData.role === 'COORDINATOR' && (
                            <div className="form-group">
                                <label className="form-label">Department Name</label>
                                <input
                                    type="text"
                                    name="departmentName"
                                    className="form-input"
                                    value={formData.departmentName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', marginBottom: '16px' }}
                            disabled={loading}
                        >
                            {loading ? 'Registering...' : 'Register Account'}
                        </button>
                        
                        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
                            Already have an account? <Link to="/login" style={{ color: 'var(--accent-primary)' }}>Sign In</Link>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp}>
                        <div className="form-group">
                            <label className="form-label">Enter 6-digit OTP from your Email</label>
                            <input
                                type="text"
                                className="form-input"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                placeholder="123456"
                                style={{ textAlign: 'center', letterSpacing: '4px', fontSize: '1.2rem', fontWeight: 'bold' }}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success"
                            style={{ width: '100%', marginBottom: '16px' }}
                            disabled={loading}
                        >
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>
                        
                        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
                            <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', textDecoration: 'underline' }}>Back to Registration</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default RegisterAdmin;
