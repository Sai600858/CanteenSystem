import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Power, PowerOff, Image as ImageIcon, Search } from 'lucide-react';

const MenuDashboard = () => {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Form State
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const backendUrl = import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') : 'http://localhost:8080';

    const fetchItems = async () => {
        try {
            const res = await api.get('/menu');
            setMenuItems(res.data);
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error('Failed to load menu items');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setName('');
        setPrice('');
        setIsActive(true);
        setImage(null);
        setImagePreview(null);
        setShowForm(false);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', name);
        formData.append('price', price);
        formData.append('isActive', isActive);
        if (image) formData.append('image', image);

        try {
            if (editingId) {
                await api.put(`/menu/${editingId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Menu item updated');
            } else {
                await api.post('/menu', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Menu item added');
            }
            resetForm();
            fetchItems();
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error('Failed to save menu item');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this specific food item?")) {
            try {
                await api.delete(`/menu/${id}`);
                toast.success('Menu item deleted');
                fetchItems();
            } catch (_error) { // eslint-disable-line no-unused-vars
                toast.error('Failed to delete item');
            }
        }
    };

    const toggleActive = async (item) => {
        const formData = new FormData();
        formData.append('name', item.name);
        formData.append('price', item.price);
        formData.append('isActive', !item.active); // flip status

        try {
            await api.put(`/menu/${item.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(item.active ? 'Item Disabled' : 'Item Activated');
            fetchItems();
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error('Failed to toggle status');
        }
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        setName(item.name);
        setPrice(item.price);
        setIsActive(item.active);
        setImage(null);
        if (item.imageUrl) {
            setImagePreview(`${backendUrl}${item.imageUrl}`);
        } else {
            setImagePreview(null);
        }
        setShowForm(true);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                <h1>Manage Canteen Menu</h1>
                <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
                    <Plus size={18} /> Add New Item
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '32px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)' }}>
                    <h2 style={{ marginBottom: '16px' }}>{editingId ? 'Edit Menu Item' : 'New Menu Item'}</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                        
                        <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Item Name</label>
                                <input type="text" className="form-input" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Samosa" />
                            </div>
                            
                            <div className="form-group">
                                <label className="form-label">Price (₹)</label>
                                <input type="number" className="form-input" required value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. 15" min="0" step="0.5" />
                            </div>

                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                                <input type="checkbox" id="isActive" checked={isActive} onChange={e => setIsActive(e.target.checked)} style={{ width: '20px', height: '20px' }} />
                                <label htmlFor="isActive" style={{ cursor: 'pointer', fontWeight: '500' }}>Item is visible & available in Canteen</label>
                            </div>
                        </div>

                        <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Food Image</label>
                                <div style={{ 
                                    border: '2px dashed var(--border-color)', 
                                    padding: '24px', 
                                    textAlign: 'center', 
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer',
                                    position: 'relative'
                                }}>
                                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'contain', borderRadius: '4px' }} />
                                    ) : (
                                        <div style={{ color: 'var(--text-secondary)' }}>
                                            <ImageIcon size={48} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                                            <p>Click to browse or drag image here</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div style={{ flex: '1 1 100%', display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                            <button type="button" className="btn" onClick={resetForm}>Cancel</button>
                            <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Create Item'}</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ marginBottom: '24px' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Search menu items..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '40px' }}
                    />
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading menu...</div>
            ) : menuItems.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>No menu items exist yet.</p>
                </div>
            ) : (
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                    gap: '24px' 
                }}>
                    {menuItems.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                        <div key={item.id} className="card" style={{ 
                            padding: '0', 
                            overflow: 'hidden', 
                            display: 'flex', 
                            flexDirection: 'column',
                            opacity: item.active ? 1 : 0.6,
                            transition: 'all 0.2s',
                            border: item.active ? '1px solid var(--border-color)' : '1px dashed var(--accent-danger)'
                        }}>
                            <div style={{ 
                                height: '160px', 
                                backgroundColor: 'var(--bg-main)', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                position: 'relative'
                            }}>
                                {item.imageUrl ? (
                                    <img src={`${backendUrl}${item.imageUrl}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <ImageIcon size={48} color="var(--border-color)" />
                                )}
                                {!item.active && (
                                    <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'var(--accent-danger)', color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>INACTIVE</div>
                                )}
                            </div>
                            
                            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>{item.name}</h3>
                                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent-success)' }}>₹{item.price}</span>
                                </div>
                                
                                <div style={{ marginTop: 'auto', paddingTop: '20px', display: 'flex', gap: '8px', borderTop: '1px solid var(--bg-main)' }}>
                                    <button className="btn" style={{ flex: 1, padding: '8px' }} onClick={() => startEdit(item)} title="Edit">
                                        <Edit2 size={16} />
                                    </button>
                                    <button className="btn" style={{ flex: 1, padding: '8px', color: item.active ? 'var(--accent-warning)' : 'var(--accent-success)' }} onClick={() => toggleActive(item)} title="Toggle Status">
                                        {item.active ? <PowerOff size={16} /> : <Power size={16} />}
                                    </button>
                                    <button className="btn" style={{ flex: 1, padding: '8px', color: 'var(--accent-danger)' }} onClick={() => handleDelete(item.id)} title="Delete">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MenuDashboard;
