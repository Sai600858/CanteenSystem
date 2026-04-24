import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Camera, Search, ShoppingCart, Check, Plus, Minus, X, Image as ImageIcon } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const ScanVoucher = () => {
    const [code, setCode] = useState('');
    const [voucher, setVoucher] = useState(null);
    const [loading, setLoading] = useState(false);
    const [scannerActive, setScannerActive] = useState(false);
    
    // Menu & Cart state
    const [searchTerm, setSearchTerm] = useState('');
    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState([]); 
    // cart item: { menuItemId, itemName, price, quantity }

    const backendUrl = import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') : 'http://localhost:8080';

    useEffect(() => {
        // Fetch active menu items on mount
        const fetchMenu = async () => {
            try {
                const res = await api.get('/menu/active');
                setMenuItems(res.data);
            } catch(_e) { // eslint-disable-line no-unused-vars
                console.error("Failed to fetch menu");
            }
        };
        fetchMenu();
    }, []);

    const startScanner = () => {
        setScannerActive(true);
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner('reader', { fps: 10, qrbox: 250 });
            scanner.render(
                (decodedText) => {
                    setCode(decodedText);
                    scanner.clear();
                    setScannerActive(false);
                    validateVoucher(decodedText);
                },
                (_err) => { /* ignores errors */ } // eslint-disable-line no-unused-vars
            );
        }, 100);
    };

    const validateVoucher = async (voucherCode) => {
        if (!voucherCode) return;
        setLoading(true);
        try {
            const res = await api.get(`/vouchers/scan/${voucherCode}`);
            setVoucher(res.data);
            setCart([]); // Reset cart on new scan
            toast.success(`Valid Voucher: ₹${res.data.amount}`);
        } catch (error) {
            toast.error(error.response?.data || 'Invalid or Expired Voucher');
            setVoucher(null);
        } finally {
            setLoading(false);
        }
    };

    // Cart Handlers
    const addToCart = (menuItem) => {
        const existing = cart.find(c => c.menuItemId === menuItem.id);
        if (existing) {
            setCart(cart.map(c => c.menuItemId === menuItem.id ? { ...c, quantity: c.quantity + 1 } : c));
        } else {
            setCart([...cart, { menuItemId: menuItem.id, itemName: menuItem.name, price: menuItem.price, quantity: 1 }]);
        }
    };

    const updateQuantity = (menuItemId, delta) => {
        const existing = cart.find(c => c.menuItemId === menuItemId);
        if (!existing) return;
        const newQty = existing.quantity + delta;
        
        if (newQty <= 0) {
            setCart(cart.filter(c => c.menuItemId !== menuItemId));
        } else {
            setCart(cart.map(c => c.menuItemId === menuItemId ? { ...c, quantity: newQty } : c));
        }
    };

    const totalAmount = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

    const handleRedeem = async () => {
        if (!voucher) return;
        
        if (totalAmount > voucher.amount) {
            toast.error(`Total (₹${totalAmount}) exceeds voucher limit (₹${voucher.amount})!`);
            return;
        }

        try {
            const res = await api.post('/vouchers/redeem', {
                voucherCode: voucher.voucherCode,
                totalAmount: totalAmount,
                items: cart
            });
            toast.success('Transaction Successful! Food items issued.');
            setVoucher(null);
            setCode('');
            setCart([]);
            window.location.href = `/bill/${res.data.id}`;
        } catch (err) {
            toast.error(err.response?.data || 'Failed to redeem voucher');
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>Canteen Point of Sale (POS)</h1>
            
            <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <input 
                        type="text" 
                        className="form-input" 
                        style={{ flex: 1, minWidth: '200px', fontSize: '1.2rem', fontFamily: 'monospace' }} 
                        placeholder="Enter Voucher Code..."
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                    />
                    <button className="btn btn-primary" onClick={() => validateVoucher(code)} disabled={loading} style={{ flex: '1 1 120px' }}>
                        <Search size={20} /> Verify
                    </button>
                    <button className="btn" style={{ backgroundColor: 'var(--bg-main)', flex: '1 1 120px' }} onClick={startScanner}>
                        <Camera size={20} /> Scan
                    </button>
                </div>
            </div>

            {scannerActive && (
                <div className="card" style={{ marginBottom: '24px' }}>
                    <div id="reader"></div>
                    <button className="btn" style={{marginTop: '12px', width: '100%'}} onClick={() => setScannerActive(false)}>Close Scanner</button>
                </div>
            )}

            {voucher && (
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div className="card" style={{ flex: '1 1 300px', borderLeft: '4px solid var(--accent-success)' }}>
                        <h2 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Voucher Validated</h2>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            <p style={{ margin: '8px 0' }}>Code: <strong style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>{voucher.voucherCode}</strong></p>
                            <p style={{ margin: '8px 0' }}>Value: <strong style={{ color: 'var(--accent-success)', fontSize: '1.5rem' }}>₹{voucher.amount}</strong></p>
                            <p style={{ margin: '8px 0' }}>Type: {voucher.examinerType}</p>
                            <p style={{ margin: '8px 0' }}>Meal: {voucher.mealType}</p>
                        </div>
                    </div>

                    <div className="card" style={{ flex: '2 1 600px', padding: '24px' }}>
                        <h2 style={{ marginBottom: '24px', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ShoppingCart size={20} /> Menu Selection
                        </h2>
                        <div style={{ marginBottom: '16px', position: 'relative' }}>
                            <input 
                                type="text" 
                                className="form-input" 
                                placeholder="Search menu..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ paddingLeft: '40px', width: '100%' }}
                            />
                            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        </div>
                        
                        {/* Interactive Menu Grid */}
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
                            gap: '16px',
                            maxHeight: '400px',
                            overflowY: 'auto',
                            paddingBottom: '16px',
                            borderBottom: '2px solid var(--border-color)',
                            marginBottom: '24px'
                        }}>
                            {menuItems.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                                <div key={item.id} 
                                    onClick={() => addToCart(item)}
                                    style={{ 
                                        border: '1px solid var(--border-color)', 
                                        borderRadius: 'var(--radius-md)', 
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                        transition: 'transform 0.1s',
                                        ':hover': { transform: 'scale(1.02)' }
                                    }}
                                >
                                    <div style={{ height: '100px', backgroundColor: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {item.imageUrl ? (
                                            <img src={`${backendUrl}${item.imageUrl}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <ImageIcon size={32} color="var(--border-color)" />
                                        )}
                                    </div>
                                    <div style={{ padding: '12px', textAlign: 'center' }}>
                                        <h4 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{item.name}</h4>
                                        <span style={{ color: 'var(--accent-success)', fontWeight: 'bold' }}>₹{item.price}</span>
                                    </div>
                                </div>
                            ))}
                            {menuItems.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No active menu items available.</p>}
                        </div>
                        
                        {/* Cart Summary */}
                        <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Current Order</h3>
                        {cart.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Tap items above to add them to the order.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                                {cart.map(c => (
                                    <div key={c.menuItemId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-main)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                                        <div style={{ flex: 1 }}>
                                            <strong>{c.itemName}</strong> <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>(₹{c.price})</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <button className="btn" style={{ padding: '4px', borderRadius: '50%' }} onClick={() => updateQuantity(c.menuItemId, -1)}>
                                                <Minus size={16} />
                                            </button>
                                            <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center' }}>{c.quantity}</span>
                                            <button className="btn" style={{ padding: '4px', borderRadius: '50%' }} onClick={() => updateQuantity(c.menuItemId, 1)}>
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                        <div style={{ width: '80px', textAlign: 'right', fontWeight: 'bold' }}>
                                            ₹{c.price * c.quantity}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        <div style={{ padding: '20px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.2rem' }}>Total Cost:</span>
                            <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: totalAmount > voucher.amount ? 'var(--accent-danger)' : 'var(--text-primary)' }}>₹{totalAmount}</span>
                        </div>
                        
                        {totalAmount > voucher.amount && (
                            <div style={{ color: 'var(--accent-danger)', fontSize: '0.9rem', marginTop: '8px', textAlign: 'right' }}>
                                Exceeds voucher limit! Please remove items.
                            </div>
                        )}
                        
                        <button 
                            className="btn btn-success" 
                            style={{ width: '100%', marginTop: '24px', padding: '16px', fontSize: '1.2rem', gap: '12px' }}
                            onClick={handleRedeem}
                            disabled={totalAmount <= 0 || totalAmount > voucher.amount}
                        >
                            <Check size={24} /> Complete Payment
                        </button>
                    </div>
                </div>
            )}
            
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <a href="/login" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '8px 16px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>Admin Login Panel</a>
            </div>
        </div>
    );
};

export default ScanVoucher;
