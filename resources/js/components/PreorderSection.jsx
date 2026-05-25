import { useState, useEffect } from 'react';
import axios from 'axios';

function useCountdown(endsAt) {
    const [timeLeft, setTimeLeft] = useState({});
    useEffect(() => {
        const calc = () => {
            const diff = new Date(endsAt) - new Date();
            if (diff <= 0) return setTimeLeft(null);
            setTimeLeft({
                days:    Math.floor(diff / 86400000),
                hours:   Math.floor((diff % 86400000) / 3600000),
                minutes: Math.floor((diff % 3600000) / 60000),
                seconds: Math.floor((diff % 60000) / 1000),
            });
        };
        calc();
        const id = setInterval(calc, 1000);
        return () => clearInterval(id);
    }, [endsAt]);
    return timeLeft;
}

export default function PreorderSection({ productId }) {
    const [stock, setStock]   = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm]     = useState({ name:'', email:'', phone:'', quantity:1 });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Ambil data stok
    useEffect(() => {
        axios.get(`/api/products/${productId}/preorder-stock`)
            .then(r => setStock(r.data));
    }, [productId]);

    const timeLeft = useCountdown(stock?.ends_at);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(`/api/products/${productId}/preorder`, form);
            setMessage(res.data.message);
            setShowForm(false);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    if (!stock?.is_preorder) return null;

    return (
        <div className="preorder-section">
            {/* Countdown Timer */}
            {timeLeft && (
                <div className="countdown">
                    <span>Preorder berakhir dalam:</span>
                    <div className="timer">
                        {['days','hours','minutes','seconds'].map(k => (
                            <div key={k} className="timer-box">
                                <strong>{String(timeLeft[k]).padStart(2,'0')}</strong>
                                <small>{k === 'days' ? 'Hari' : k === 'hours' ? 'Jam' : k === 'minutes' ? 'Menit' : 'Detik'}</small>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Stok Badge */}
            <div className={`stock-badge ${stock.remaining < 10 ? 'low' : ''}`}>
                {stock.remaining > 0
                    ? `Sisa ${stock.remaining} slot preorder`
                    : 'Preorder penuh!'}
            </div>

            {/* Tombol + Form */}
            {stock.remaining > 0 && !message && (
                <>
                    <button onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Batal' : 'Preorder Sekarang'}
                    </button>

                    {showForm && (
                        <form onSubmit={handleSubmit}>
                            <input placeholder="Nama lengkap" required
                                value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                            <input type="email" placeholder="Email" required
                                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                            <input placeholder="No. HP (opsional)"
                                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                            <input type="number" min="1" max={stock.remaining}
                                value={form.quantity} onChange={e => setForm({...form, quantity: +e.target.value})} />
                            <button type="submit" disabled={loading}>
                                {loading ? 'Memproses...' : 'Konfirmasi Preorder'}
                            </button>
                        </form>
                    )}
                </>
            )}

            {message && <p className="success-msg">{message}</p>}
        </div>
    );
}