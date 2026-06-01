import { Head, Link, usePage, router } from '@inertiajs/react';
import React, { useState, useMemo, useEffect } from 'react';
import {
    Search, ShoppingCart, User, Ticket, Award, Star, ArrowRight,
    X, Plus, Minus, ShoppingBag, Store, HelpCircle, Instagram,
    MessageCircle, Facebook, MapPin, Phone, Mail, Quote
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { login, register, dashboard } from '@/routes';

/* ─── Colour tokens ─────────────────────────────────────────── */
const C = {
    wine:   '#350616',
    rose:   '#994d47',
    brick:  '#66281f',
    tan:    '#9d8361',
    sand:   '#bfb9a3',
    cream:  '#e6e5d5',
} as const;

/* ─── Interfaces ─────────────────────────────────────────────── */
interface Category  { id:number; name:string; slug:string; image:string|null; products_count:number }
interface Product   { id:number; category_id:number|null; name:string; slug:string; sku:string; description:string|null; cover:string|null; cover_url:string; price:string; stock:number; metadata:any; is_active:boolean; category?:Category; reviews?:any[] }
interface CartItem  { id:number; user_id:number; product_id:number; quantity:number; product:Product }
interface UserCoupon{ id:number; coupon_id:number; status:string; coupon:{ id:number; code:string; discount_type:'percentage'|'fixed'; discount_value:string; min_purchase:string } }

/* ─── Static testimonials ─────────────────────────────────────── */
const TESTIMONIALS = [
    { name:'Anisa R.',    text:'Croissant-nya renyah banget, ngalahin bakery di mall! Pengiriman juga cepet.',  rating:5 },
    { name:'Budi S.',     text:'Kue ulang tahun custom-nya cantik & enak. Semua tamu pesta pada minta kontaknya!', rating:5 },
    { name:'Citra M.',    text:'Langganan tiap minggu. Roti sobek cokelatnya wajib beli, selalu habis cepet.',  rating:5 },
    { name:'Dino P.',     text:'Value for money banget. Bahan organik tapi harga tetap terjangkau. Recommended!', rating:5 },
];
// Tambahkan style global untuk animasi background
const globalStyles = `
  @keyframes bgShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes floatOrb1 {
    0%,100% { transform: translate(0,0) scale(1); }
    50%      { transform: translate(40px,-30px) scale(1.08); }
  }
  @keyframes floatOrb2 {
    0%,100% { transform: translate(0,0) scale(1); }
    50%      { transform: translate(-30px,20px) scale(1.05); }
  }
  @keyframes floatOrb3 {
    0%,100% { transform: translate(0,0) scale(1); }
    50%      { transform: translate(20px,30px) scale(0.96); }
  }
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(18px); }
    to   { opacity:1; transform:translateY(0); }
  }
`;
/* ─── Component ──────────────────────────────────────────────── */
export default function Welcome({
    products    = [],
    categories  = [],
    userCoupons = [],
    cartItems   = [],
    canRegister = true,
}: {
    products?:Product[]; categories?:Category[]; userCoupons?:UserCoupon[];
    cartItems?:CartItem[]; canRegister?:boolean;
}) {
    const { auth, currentTeam } = usePage().props as any;
    const dashboardUrl  = currentTeam ? dashboard(currentTeam.slug).url : '/';
    const isLoggedIn    = !!auth?.user;
    const isMember      = auth?.user?.member_status && auth.user.member_status !== 'none';
    const memberPoints  = auth?.user?.member_points ?? 0;

    const [searchTerm,          setSearchTerm]          = useState('');
    const [selectedCategory,    setSelectedCategory]    = useState<string|null>(null);
    const [cartOpen,            setCartOpen]            = useState(false);
    const [notes,               setNotes]               = useState('');
    const [selectedCouponId,    setSelectedCouponId]    = useState<number|null>(null);
    const [pickupLocation,      setPickupLocation]      = useState<'sudut'|'malioboro'>('sudut');
    const [mobileMenuOpen,      setMobileMenuOpen]      = useState(false);
    const [scrolled,            setScrolled]            = useState(false);
    const [heroSlideIdx,        setHeroSlideIdx]        = useState(0);
    const [selectedProduct,     setSelectedProduct]     = useState<Product|null>(null);
    const [modalQty,            setModalQty]            = useState(1);

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handler);
        return () => window.removeEventListener('scroll', handler);
    }, []);

    const heroProducts = useMemo(() => products.filter(p => p.is_active && p.cover_url).slice(0, 6), [products]);

    useEffect(() => {
        if (heroProducts.length < 2) return;
        const timer = setInterval(() => {
            setHeroSlideIdx(i => (i + 1) % heroProducts.length);
        }, 3000);
        return () => clearInterval(timer);
    }, [heroProducts]);

    const getProductStats = (product:Product) => {
        const reviews = product.reviews || [];
        if (!reviews.length) return { average:'4.8', count:12 };
        const sum = reviews.reduce((a,r) => a + r.rating, 0);
        return { average:(sum/reviews.length).toFixed(1), count:reviews.length };
    };

    const handleAddToCart = (product:Product, openDrawer=false) => {
        if (!isLoggedIn) { window.location.href = login().url; return; }
        router.post('/cart', { product_id:product.id, quantity:1 }, {
            preserveScroll:true,
            onSuccess: () => { if (openDrawer) setCartOpen(true); },
        });
    };

    const handleUpdateQuantity = (itemId:number, newQty:number, maxStock:number) => {
        if (newQty <= 0) { handleRemoveItem(itemId); return; }
        if (newQty > maxStock) return;
        router.patch(`/cart/${itemId}`, { quantity:newQty }, { preserveScroll:true });
    };

    const handleRemoveItem = (itemId:number) =>
        router.delete(`/cart/${itemId}`, { preserveScroll:true });

    const STATIC_CATEGORIES = [
        { name: 'Breads',             emoji: '🍞' },
        { name: 'Cake & Tart',        emoji: '🎂' },
        { name: 'Chiffon & Rolls Cake', emoji: '🍰' },
        { name: 'Cookies',            emoji: '🍪' },
        { name: 'Lapis',              emoji: '🟫' },
        { name: 'Pastry & Danish',    emoji: '🥐' },
        { name: 'Pudding',            emoji: '🍮' },
        { name: 'Snackbox',           emoji: '📦' },
        { name: 'Traditional',        emoji: '🌿' },
    ];

    const filteredProducts = useMemo(() => products.filter(p => {
        const s = searchTerm.toLowerCase();
        const matchSearch = p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s) || (p.description||'').toLowerCase().includes(s);
        const matchCat    = !selectedCategory || p.metadata?.category === selectedCategory;
        return matchSearch && matchCat;
    }), [products, searchTerm, selectedCategory]);

    const formatIDR = (v:number|string) =>
        new Intl.NumberFormat('id-ID',{ style:'currency', currency:'IDR', minimumFractionDigits:0 }).format(Number(v));

    const subtotal = useMemo(() =>
        cartItems.reduce((a,i) => a + Number(i.product.price)*i.quantity, 0), [cartItems]);

    const activeCoupon = useMemo(() =>
        selectedCouponId ? userCoupons.find(u => u.id === selectedCouponId) : null,
        [selectedCouponId, userCoupons]);

    const discountAmount = useMemo(() => {
        if (!activeCoupon) return 0;
        const c = activeCoupon.coupon;
        if (subtotal < Number(c.min_purchase)) return 0;
        return c.discount_type === 'percentage'
            ? subtotal * (Number(c.discount_value)/100)
            : Number(c.discount_value);
    }, [activeCoupon, subtotal]);

    const totalAmount  = useMemo(() => Math.max(0, subtotal - discountAmount), [subtotal, discountAmount]);
    const pointsEarned = useMemo(() => isMember ? Math.floor(totalAmount/10000) : 0, [isMember, totalAmount]);

    const handleCheckout = () => {
        if (!isLoggedIn) { window.location.href = login().url; return; }
        router.visit(`/checkout?pickup=${pickupLocation}`);
    };

    const cartCount = cartItems.reduce((a,b) => a+b.quantity, 0);

    return (
        <>
            <Head>
                <title>Kala Karsa Bakery — Toko Roti & Kue Premium</title>
                <meta name="description" content="Kala Karsa Bakery menyajikan aneka roti manis, croissant renyah, cake ulang tahun cantik, dan kue kering premium. Dipanggang segar setiap hari." />
            </Head>

            {/* ── Global animation keyframes ── */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

                .kkb-root *{box-sizing:border-box}
                @keyframes floatA{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,-35px) scale(1.08)}}
                @keyframes floatB{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-30px,25px) scale(1.05)}}
                @keyframes floatC{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(20px,30px) scale(0.96)}}
                @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
                @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
                @keyframes pulse{0%,100%{opacity:1}50%{opacity:.65}}
                @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

                .kkb-anim-1{animation:fadeUp .65s ease both .1s}
                .kkb-anim-2{animation:fadeUp .65s ease both .25s}
                .kkb-anim-3{animation:fadeUp .65s ease both .4s}
                .kkb-anim-4{animation:fadeUp .65s ease both .55s}
                .kkb-anim-5{animation:fadeUp .65s ease both .7s}
                .kkb-anim-6{animation:fadeUp .65s ease both .85s}

                .kkb-card{transition:transform .28s ease,box-shadow .28s ease}
                .kkb-card:hover{transform:translateY(-5px);box-shadow:0 16px 40px rgba(53,6,22,.14)!important}

                .kkb-cat-btn{transition:transform .2s,border-color .2s,background .2s}
                .kkb-cat-btn:hover .kkb-cat-circle,.kkb-cat-btn.active .kkb-cat-circle{transform:scale(1.1);border-color:${C.rose}!important;background:rgba(153,77,71,.12)!important}
                .kkb-cat-btn.active span{color:${C.wine}!important;font-weight:600!important}

                .kkb-hero-btn{transition:background .2s,transform .18s}
                .kkb-hero-btn:hover{background:${C.brick}!important;transform:translateY(-2px)}

                .kkb-scrollbar-none{scrollbar-width:none}
                .kkb-scrollbar-none::-webkit-scrollbar{display:none}

                .kkb-footer-link{transition:color .15s}
                .kkb-footer-link:hover{color:${C.sand}!important}

                .kkb-testi-card{transition:transform .25s,box-shadow .25s}
                .kkb-testi-card:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(53,6,22,.11)!important}

                .kkb-outline-btn{transition:background .15s,transform .15s}
                .kkb-outline-btn:hover{background:rgba(53,6,22,.06)!important}
                .kkb-filled-btn{transition:background .15s,transform .15s}
                .kkb-filled-btn:hover{background:${C.brick}!important;transform:scale(1.02)}

                .kkb-nav-link{transition:color .15s}
                .kkb-nav-link:hover{color:${C.rose}!important}
            `}</style>

            <div className="kkb-root" style={{
                fontFamily:'\'DM Sans\',sans-serif',
                minHeight:'100vh',
                background:`radial-gradient(ellipse 100% 45% at 50% 0%, rgba(220,50,70,0.35) 0%, rgba(255,150,150,0.15) 40%, transparent 70%), radial-gradient(ellipse 100% 55% at 50% 100%, rgba(180,20,40,0.4) 0%, rgba(220,80,80,0.2) 40%, transparent 70%), #fdfcfb`,
                position:'relative',
                overflowX:'hidden',
            }}>

                {/* ── Floating ambient orbs ── */}
                <div style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none',overflow:'hidden'}}>
                    {[
                        {w:520,h:520,bg:C.rose,  top:'-160px',left:'-160px', anim:'floatA 18s ease-in-out infinite', op:.12},
                        {w:400,h:400,bg:C.wine,  bottom:'5%', right:'-120px',anim:'floatB 24s ease-in-out infinite', op:.10},
                        {w:280,h:280,bg:C.tan,   top:'38%',  left:'32%',    anim:'floatC 30s ease-in-out infinite', op:.09},
                    ].map((o,i) => (
                        <div key={i} style={{
                            position:'absolute',
                            width:o.w, height:o.h,
                            borderRadius:'50%',
                            background:`radial-gradient(circle, ${o.bg} 0%, transparent 70%)`,
                            top:o.top, left:o.left, right:o.right as any, bottom:o.bottom as any,
                            opacity:o.op,
                            filter:'blur(70px)',
                            animation:o.anim,
                        }}/>
                    ))}
                </div>

                {/* ── Top Accent Banner ── */}
                <div className="kkb-anim-1" style={{
                    position:'relative',zIndex:10,
                    background:C.wine,
                    color:C.cream,
                    fontSize:11,letterSpacing:'0.04em',
                    padding:'8px 24px',
                    display:'flex',justifyContent:'space-between',alignItems:'center',
                    flexWrap:'wrap',gap:6,
                }}>
                    <div style={{display:'flex',gap:18,alignItems:'center',opacity:.8}}>
                        <span style={{display:'flex',alignItems:'center',gap:5}}><Store size={12}/> Seller Centre</span>
                        <span style={{opacity:.35}}>|</span>
                        <span style={{display:'flex',alignItems:'center',gap:5}}><HelpCircle size={12}/> Bantuan &amp; FAQ</span>
                    </div>
                    {isLoggedIn
                        ? <span style={{fontWeight:600,fontSize:11,animation:'pulse 2.5s infinite'}}>🪙 {memberPoints} Poin Belanja {isMember ? '(Member)' : ''}</span>
                        : <span style={{opacity:.8,fontSize:11}}>Beli sekarang &amp; raih Poin reward melimpah!</span>
                    }
                </div>

                {/* ── Primary Navbar ── */}
                <header className="kkb-anim-2" style={{
                    position:'sticky',top:0,zIndex:40,
                    background: scrolled ? 'rgba(230,229,213,0.92)' : 'rgba(230,229,213,0.75)',
                    backdropFilter:'blur(20px)',
                    borderBottom:`1px solid rgba(53,6,22,${scrolled?'.14':'.08'})`,
                    padding:'14px 32px',
                    display:'flex',alignItems:'center',gap:16,
                    transition:'background .3s,border-color .3s,box-shadow .3s',
                    boxShadow: scrolled ? '0 4px 24px rgba(53,6,22,.08)' : 'none',
                }}>
                    {/* Logo */}
                    <Link href="/" style={{display:'flex',alignItems:'center',gap:10,textDecoration:'none',flexShrink:0}}>
                        <div style={{
                            width:40,height:40,borderRadius:10,
                            background:`linear-gradient(135deg, ${C.wine}, ${C.brick})`,
                            display:'flex',alignItems:'center',justifyContent:'center',
                            boxShadow:`0 4px 12px rgba(53,6,22,.25)`,
                        }}>
                            <img src="/favicon.svg" alt="logo" style={{width:26,height:26,objectFit:'contain',filter:'brightness(10)'}} />
                        </div>
                        <span style={{fontFamily:'\'Playfair Display\',serif',fontWeight:700,fontSize:16,color:C.wine}}>
                            Kala Karsa Bakery
                        </span>
                    </Link>

                    {/* Search */}
                    <div style={{flex:1,maxWidth:400,position:'relative'}}>
                        <Search style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:C.tan}} size={14}/>
                        <input
                            type="text"
                            placeholder="Cari roti, croissant, cake..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{
                                width:'100%',padding:'9px 36px 9px 36px',
                                borderRadius:99,border:`1.5px solid rgba(53,6,22,.14)`,
                                background:'rgba(255,255,255,.55)',
                                fontSize:12,color:C.wine,outline:'none',
                                fontFamily:'\'DM Sans\',sans-serif',
                                transition:'border-color .2s,background .2s',
                            }}
                            onFocus={e=>{e.target.style.borderColor=C.rose;e.target.style.background='rgba(255,255,255,.85)'}}
                            onBlur={e=>{e.target.style.borderColor='rgba(53,6,22,.14)';e.target.style.background='rgba(255,255,255,.55)'}}
                        />
                        {searchTerm && (
                            <button onClick={()=>setSearchTerm('')} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:C.tan,display:'flex'}}>
                                <X size={13}/>
                            </button>
                        )}
                    </div>

                    {/* Actions */}
                    <div style={{display:'flex',alignItems:'center',gap:10,marginLeft:'auto'}}>
                        {/* Cart */}
                        <button onClick={()=>setCartOpen(true)} style={{
                            position:'relative',background:'none',border:`1.5px solid rgba(53,6,22,.14)`,
                            borderRadius:99,width:40,height:40,display:'flex',alignItems:'center',justifyContent:'center',
                            cursor:'pointer',color:C.wine,transition:'background .2s',
                        }}
                            onMouseEnter={e=>(e.currentTarget.style.background='rgba(53,6,22,.07)')}
                            onMouseLeave={e=>(e.currentTarget.style.background='none')}
                        >
                            <ShoppingCart size={18}/>
                            {cartCount > 0 && (
                                <span style={{
                                    position:'absolute',top:-4,right:-4,
                                    background:C.rose,color:C.cream,
                                    fontSize:9,fontWeight:700,
                                    width:17,height:17,borderRadius:'50%',
                                    display:'flex',alignItems:'center',justifyContent:'center',
                                    border:`2px solid ${C.cream}`,
                                }}>{cartCount}</span>
                            )}
                        </button>

                        {isLoggedIn ? (
                            <Link href={dashboardUrl} style={{
                                display:'inline-flex',alignItems:'center',gap:6,
                                padding:'8px 18px',borderRadius:99,
                                background:'none',border:`1.5px solid ${C.wine}`,
                                color:C.wine,fontSize:12,fontWeight:500,
                                textDecoration:'none',transition:'background .2s',
                            }}
                                onMouseEnter={e=>(e.currentTarget.style.background='rgba(53,6,22,.07)')}
                                onMouseLeave={e=>(e.currentTarget.style.background='none')}
                            >
                                <User size={13}/> Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href={login().url} style={{fontSize:12,fontWeight:500,color:C.tan,textDecoration:'none'}} className="kkb-nav-link">
                                    Log in
                                </Link>
                                {canRegister && (
                                    <Link href={register().url} style={{
                                        padding:'8px 20px',borderRadius:99,
                                        background:C.wine,color:C.cream,
                                        fontSize:12,fontWeight:600,textDecoration:'none',
                                        boxShadow:`0 4px 14px rgba(53,6,22,.28)`,
                                        transition:'background .2s,transform .15s',
                                    }}
                                        onMouseEnter={e=>{e.currentTarget.style.background=C.brick;e.currentTarget.style.transform='scale(1.04)'}}
                                        onMouseLeave={e=>{e.currentTarget.style.background=C.wine;e.currentTarget.style.transform='scale(1)'}}
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </header>

                {/* ── Hero Banner ── */}
                <div className="kkb-anim-3" style={{margin:'20px 32px',position:'relative',zIndex:5}}>
                    <div style={{
                        borderRadius:22,overflow:'hidden',
                        position:'relative',
                        boxShadow:`0 16px 56px rgba(53,6,22,.28)`,
                        minHeight:'clamp(200px,28vw,300px)',
                    }}>
                        {/* Background slides */}
                        {heroProducts.length > 0 ? heroProducts.map((p, i) => (
                            <div key={p.id} style={{
                                position:'absolute',inset:0,
                                opacity: i === heroSlideIdx ? 1 : 0,
                                transition:'opacity 1.2s ease',
                            }}>
                                <img src={p.cover_url} alt={p.name} style={{
                                    width:'100%',height:'100%',objectFit:'cover',
                                    position:'absolute',inset:0,
                                }}/>
                            </div>
                        )) : (
                            <div style={{position:'absolute',inset:0,background:`linear-gradient(120deg,${C.wine},${C.brick})`}}/>
                        )}

                        {/* Dark overlay — left gradient for text readability */}
                        <div style={{
                            position:'absolute',inset:0,
                            background:`linear-gradient(to right, rgba(53,6,22,.82) 0%, rgba(53,6,22,.60) 45%, rgba(53,6,22,.15) 75%, transparent 100%)`,
                        }}/>

                        {/* Grain overlay */}
                        <div style={{
                            position:'absolute',inset:0,
                            backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
                            opacity:.35,pointerEvents:'none',
                        }}/>

                        {/* Content */}
                        <div style={{
                            position:'relative',zIndex:2,
                            display:'flex',flexDirection:'column',alignItems:'flex-start',justifyContent:'center',
                            minHeight:'clamp(320px,45vw,480px)',
                            padding:'52px 52px',
                            textAlign:'left',
                            maxWidth:580,
                        }}>
                            <div style={{
                                display:'inline-flex',alignItems:'center',gap:6,
                                background:'rgba(230,229,213,.12)',
                                border:'1px solid rgba(230,229,213,.2)',
                                borderRadius:99,padding:'4px 14px',
                                fontSize:10,fontWeight:600,
                                color:C.sand,letterSpacing:'0.08em',
                                textTransform:'uppercase',marginBottom:20,
                            }}>
                                🍞 Toko Roti &amp; Kue Premium · Kala Karsa Bakery
                            </div>
 
                            <h1 style={{
                                fontFamily:'\'Playfair Display\',serif',
                                fontSize:'clamp(22px,3vw,38px)',fontWeight:900,
                                color:C.cream,lineHeight:1.12,marginBottom:16,
                            }}>
                                Kehangatan yang Menemani Setiap Langkah Ceritamu                            
                            </h1>
                            <p style={{fontSize:13,color:C.sand,opacity:.88,lineHeight:1.8,marginBottom:28,maxWidth:480}}>
                                Sajian roti dan kue premium yang diracik sepenuh hati, membawa kelembutan autentik untuk melengkapi kebahagiaan di meja Anda.
                                Kumpulkan <strong style={{color:C.cream}}>1 Point setiap Rp 10.000</strong>, lalu tukarkan langsung dengan voucher!
                            </p>
                            {!isLoggedIn && (
                                <button className="kkb-hero-btn" onClick={()=>window.location.href=register().url} style={{
                                    display:'inline-flex',alignItems:'center',gap:8,
                                    background:C.cream,color:C.wine,
                                    padding:'12px 28px',borderRadius:99,
                                    fontWeight:700,fontSize:13,border:'none',cursor:'pointer',
                                    fontFamily:'\'DM Sans\',sans-serif',
                                    boxShadow:`0 6px 20px rgba(0,0,0,.25)`,
                                }}>
                                    Gabung Member Sekarang <ArrowRight size={14}/>
                                </button>
                            )}

                            {/* Dot indicators + product name */}
                            {heroProducts.length > 1 && (
                                <div style={{
                                    position:'absolute',bottom:24,left:0,right:0,
                                    display:'flex',flexDirection:'column',alignItems:'center',gap:8,
                                }}>
                                    <span style={{
                                        fontSize:11,color:C.cream,opacity:.7,
                                        fontStyle:'italic',letterSpacing:'0.03em',
                                    }}>
                                        {heroProducts[heroSlideIdx]?.name}
                                    </span>
                                    <div style={{display:'flex',gap:5}}>
                                        {heroProducts.map((_,i) => (
                                            <button key={i} onClick={()=>setHeroSlideIdx(i)} style={{
                                                width: i===heroSlideIdx ? 20 : 6,
                                                height:6,borderRadius:99,border:'none',cursor:'pointer',
                                                background: i===heroSlideIdx ? C.cream : 'rgba(230,229,213,.4)',
                                                padding:0,
                                                transition:'width .3s, background .3s',
                                            }}/>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Categories ── */}
                <div className="kkb-anim-4" style={{
                    margin:'0 32px 20px',position:'relative',zIndex:5,
                    background:'rgba(255,255,255,.38)',
                    border:`1px solid rgba(53,6,22,.09)`,
                    borderRadius:18,padding:'24px 28px',
                    backdropFilter:'blur(10px)',
                }}>
                    <h2 style={{fontSize:12,fontWeight:500,color:C.tan,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:20,display:'flex',alignItems:'center',gap:6}}>
                        <Store size={14}/> Jelajahi Kategori Produk
                    </h2>
                    <div className="kkb-scrollbar-none" style={{display:'flex',gap:22,overflowX:'auto',paddingBottom:4,justifyContent:'center'}}>
                        {/* All */}
                        <button
                            className={`kkb-cat-btn ${!selectedCategory?'active':''}`}
                            onClick={()=>setSelectedCategory(null)}
                            style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,background:'none',border:'none',cursor:'pointer',flexShrink:0,padding:0}}
                        >
                            <div className="kkb-cat-circle" style={{
                                width:58,height:58,borderRadius:'50%',
                                background:'rgba(53,6,22,.07)',
                                border:`1.5px solid ${!selectedCategory?C.rose:'rgba(53,6,22,.14)'}`,
                                display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,
                            }}>🛍️</div>
                            <span style={{fontSize:11,color:!selectedCategory?C.wine:C.tan,fontWeight:!selectedCategory?600:400}}>
                                Semua Produk
                            </span>
                        </button>
                        {STATIC_CATEGORIES.map(cat => (
                            <button
                                key={cat.name}
                                className={`kkb-cat-btn ${selectedCategory===cat.name?'active':''}`}
                                onClick={()=>setSelectedCategory(cat.name)}
                                style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,background:'none',border:'none',cursor:'pointer',flexShrink:0,padding:0}}
                            >
                                <div className="kkb-cat-circle" style={{
                                    width:58,height:58,borderRadius:'50%',
                                    background:'rgba(53,6,22,.07)',
                                    border:`1.5px solid ${selectedCategory===cat.name?C.rose:'rgba(53,6,22,.14)'}`,
                                    display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,
                                }}>
                                    {cat.emoji}
                                </div>
                                <span style={{fontSize:11,color:selectedCategory===cat.name?C.wine:C.tan,fontWeight:selectedCategory===cat.name?600:400}}>
                                    {cat.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Products Grid ── */}
                <div className="kkb-anim-5" style={{margin:'0 32px 32px',position:'relative',zIndex:5}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',marginBottom:16}}>
                        <div>
                            <h2 style={{fontFamily:'\'Playfair Display\',serif',fontSize:22,fontWeight:700,color:C.wine,marginBottom:2}}>
                                {selectedCategory
                                    ? `Kategori: ${selectedCategory}`
                                    : 'Katalog Produk Unggulan'
                                }
                            </h2>
                            <p style={{fontSize:11,color:C.tan}}>Menampilkan {filteredProducts.length} produk siap dibeli</p>
                        </div>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div style={{
                            background:'rgba(255,255,255,.4)',borderRadius:18,
                            border:`1px solid rgba(53,6,22,.09)`,
                            padding:'64px 24px',textAlign:'center',
                        }}>
                            <div style={{width:52,height:52,background:'rgba(53,6,22,.07)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',color:C.tan}}>
                                <Search size={22}/>
                            </div>
                            <h3 style={{fontWeight:700,color:C.wine,fontSize:14,marginBottom:6}}>Produk Tidak Ditemukan</h3>
                            <p style={{fontSize:12,color:C.tan,marginBottom:16}}>Tidak ada produk untuk kata kunci "{searchTerm}"</p>
                            <button onClick={()=>{setSearchTerm('');setSelectedCategorySlug(null)}} style={{
                                background:C.wine,color:C.cream,border:'none',cursor:'pointer',
                                padding:'9px 22px',borderRadius:99,fontSize:12,fontWeight:600,
                                fontFamily:'\'DM Sans\',sans-serif',
                            }}>
                                Bersihkan Filter
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            display:'grid',
                            gridTemplateColumns:'repeat(auto-fill, minmax(200px,1fr))',
                            gap:16,
                        }}>
                            {filteredProducts.map(product => {
                                const { average, count } = getProductStats(product);
                                const pts = Math.floor(Number(product.price)/10000);
                                return (
                                    <div key={product.id} className="kkb-card" style={{
                                        background:'rgba(255,255,255,.45)',
                                        border:`1px solid rgba(53,6,22,.09)`,
                                        borderRadius:16,overflow:'hidden',
                                        backdropFilter:'blur(8px)',
                                        display:'flex',flexDirection:'column',
                                    }}>
                                        {/* Image */}
                                        <div onClick={()=>{setSelectedProduct(product);setModalQty(1);}} style={{aspectRatio:'1',position:'relative',overflow:'hidden',background:`linear-gradient(135deg, ${C.sand}, ${C.tan})`,cursor:'pointer'}}>
                                            <img src={product.cover_url} alt={product.name} style={{width:'100%',height:'100%',objectFit:'cover',transition:'transform .5s ease'}}
                                                onMouseEnter={e=>(e.currentTarget.style.transform='scale(1.05)')}
                                                onMouseLeave={e=>(e.currentTarget.style.transform='scale(1)')}
                                            />
                                            {product.stock <= 0
                                                ? <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,.58)',backdropFilter:'blur(2px)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                                                    <span style={{background:C.wine,color:C.cream,fontSize:9,fontWeight:700,padding:'4px 12px',borderRadius:99,letterSpacing:'0.1em',textTransform:'uppercase'}}>Habis</span>
                                                  </div>
                                                : product.stock <= 5
                                                    ? <div style={{position:'absolute',top:10,left:10,background:C.wine,color:C.cream,fontSize:9,fontWeight:700,padding:'3px 9px',borderRadius:99}}>Sisa {product.stock}</div>
                                                    : null
                                            }
                                            {product.category && (
                                                <div style={{position:'absolute',top:10,right:10,background:'rgba(0,0,0,.55)',color:'#fff',fontSize:9,fontWeight:500,padding:'3px 8px',borderRadius:4}}>
                                                    {product.category.name}
                                                </div>
                                            )}
                                        </div>

                                        {/* Body */}
                                        <div style={{padding:'14px 14px 16px',display:'flex',flexDirection:'column',flex:1,gap:10}}>
                                            <div>
                                                <h3 onClick={()=>setSelectedProduct(product)} style={{fontFamily:'\'Playfair Display\',serif',fontSize:13,fontWeight:700,color:C.wine,marginBottom:4,lineHeight:1.35,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',cursor:'pointer'}}>
                                                    {product.name}
                                                </h3>
                                                <div style={{display:'flex',alignItems:'center',gap:4,fontSize:11}}>
                                                    <Star size={11} fill="#d4a843" color="#d4a843"/>
                                                    <span style={{fontWeight:700,color:C.wine}}>{average}</span>
                                                    <span style={{color:C.sand}}>|</span>
                                                    <span style={{color:C.tan}}>{count} Ulasan</span>
                                                </div>
                                            </div>
                                            <div style={{marginTop:'auto'}}>
                                                <div style={{fontWeight:800,fontSize:15,color:C.wine,marginBottom:4}}>
                                                    {formatIDR(product.price)}
                                                </div>
                                                <div style={{
                                                    display:'inline-flex',alignItems:'center',gap:4,
                                                    background:'rgba(53,6,22,.07)',
                                                    border:`1px solid rgba(53,6,22,.1)`,
                                                    borderRadius:4,padding:'2px 8px',
                                                    fontSize:9,fontWeight:700,color:C.brick,marginBottom:10,
                                                }}>
                                                    🪙 Dapatkan +{pts} Poin
                                                </div>
                                                {product.stock > 0 ? (
                                                    <div style={{display:'flex',flexDirection:'column',gap:6}}>
                                                        <button className="kkb-outline-btn" onClick={()=>handleAddToCart(product,false)} style={{
                                                            width:'100%',padding:'7px',borderRadius:9,
                                                            border:`1.5px solid rgba(53,6,22,.2)`,
                                                            background:'transparent',color:C.wine,
                                                            fontSize:10,fontWeight:600,cursor:'pointer',
                                                            fontFamily:'\'DM Sans\',sans-serif',
                                                        }}>
                                                            Tambah Keranjang
                                                        </button>
                                                        <button className="kkb-filled-btn" onClick={()=>handleAddToCart(product,true)} style={{
                                                            width:'100%',padding:'7px',borderRadius:9,
                                                            border:'none',background:C.wine,color:C.cream,
                                                            fontSize:10,fontWeight:600,cursor:'pointer',
                                                            fontFamily:'\'DM Sans\',sans-serif',
                                                        }}>
                                                            Beli Langsung
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button disabled style={{width:'100%',padding:'7px',borderRadius:9,border:'none',background:'rgba(53,6,22,.1)',color:C.tan,fontSize:10,fontWeight:600,cursor:'not-allowed'}}>
                                                        Stok Habis
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ── Testimonials ── */}
                <div className="kkb-anim-6" style={{margin:'0 32px 32px',position:'relative',zIndex:5}}>
                    <div style={{
                        background:'rgba(255,255,255,.32)',
                        border:`1px solid rgba(53,6,22,.09)`,
                        borderRadius:18,padding:'32px 28px',
                        backdropFilter:'blur(10px)',
                    }}>
                        <div style={{textAlign:'center',marginBottom:28}}>
                            <h2 style={{fontFamily:'\'Playfair Display\',serif',fontSize:26,fontWeight:700,color:C.wine,marginBottom:6}}>
                                Apa Kata Mereka?
                            </h2>
                            <p style={{fontSize:12,color:C.tan}}>Ribuan pelanggan setia mempercayai Kala Karsa Bakery setiap harinya.</p>
                        </div>
                        <div style={{
                            display:'grid',
                            gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',
                            gap:16,
                        }}>
                            {TESTIMONIALS.map((t,i) => (
                                <div key={i} className="kkb-testi-card" style={{
                                    background:'rgba(255,255,255,.55)',
                                    border:`1px solid rgba(53,6,22,.08)`,
                                    borderRadius:14,padding:'20px 18px',
                                    backdropFilter:'blur(6px)',
                                }}>
                                    <Quote size={18} style={{color:C.rose,marginBottom:10,opacity:.7}}/>
                                    <p style={{fontSize:12,color:C.brick,lineHeight:1.75,marginBottom:14,fontStyle:'italic'}}>
                                        "{t.text}"
                                    </p>
                                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                                            <div style={{
                                                width:34,height:34,borderRadius:'50%',
                                                background:`linear-gradient(135deg, ${C.rose}, ${C.brick})`,
                                                display:'flex',alignItems:'center',justifyContent:'center',
                                                color:C.cream,fontSize:13,fontWeight:700,
                                            }}>
                                                {t.name[0]}
                                            </div>
                                            <span style={{fontSize:12,fontWeight:600,color:C.wine}}>{t.name}</span>
                                        </div>
                                        <div style={{display:'flex',gap:1}}>
                                            {[...Array(t.rating)].map((_,j)=>(
                                                <Star key={j} size={10} fill="#d4a843" color="#d4a843"/>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Footer ── */}
                <footer style={{
                    position:'relative',zIndex:5,
                    background:`linear-gradient(160deg, ${C.wine} 0%, ${C.brick} 100%)`,
                    color:C.cream,
                    padding:'40px 32px 0',
                }}>
                    <div style={{
                        display:'grid',
                        gridTemplateColumns:'2fr 1fr 1fr 1fr',
                        gap:28,marginBottom:32,
                    }}>
                        {/* Brand */}
                        <div>
                            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
                                <div style={{width:36,height:36,borderRadius:8,background:'rgba(230,229,213,.15)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                                    <img src="/favicon.svg" alt="logo" style={{width:22,height:22,objectFit:'contain',filter:'brightness(10)'}}/>
                                </div>
                                <span style={{fontFamily:'\'Playfair Display\',serif',fontSize:17,fontWeight:700}}>Kala Karsa Bakery</span>
                            </div>
                            <p style={{fontSize:12,color:'rgba(230,229,213,.65)',lineHeight:1.85,marginBottom:16}}>
                                Bakery &amp; Pastry sejak 2025.<br/>Dibuat dengan cinta dari bahan terbaik.
                            </p>
                            <div style={{display:'flex',gap:10}}>
                                {[Instagram, MessageCircle, Facebook].map((Icon,i) => (
                                    <a key={i} href="#" style={{
                                        width:32,height:32,borderRadius:'50%',
                                        background:'rgba(230,229,213,.12)',
                                        border:'1px solid rgba(230,229,213,.18)',
                                        display:'flex',alignItems:'center',justifyContent:'center',
                                        color:'rgba(230,229,213,.7)',textDecoration:'none',
                                        transition:'background .15s,color .15s',
                                    }}
                                        onMouseEnter={e=>{e.currentTarget.style.background='rgba(230,229,213,.22)';e.currentTarget.style.color=C.cream}}
                                        onMouseLeave={e=>{e.currentTarget.style.background='rgba(230,229,213,.12)';e.currentTarget.style.color='rgba(230,229,213,.7)'}}
                                    >
                                        <Icon size={13}/>
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Menu */}
                        <div>
                            <h4 style={{fontSize:11,fontWeight:600,color:C.sand,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:14}}>Menu</h4>
                            {['Katalog Produk','Custom Order','FAQ','Kritik & Saran'].map(l => (
                                <a key={l} href="#" className="kkb-footer-link" style={{display:'block',fontSize:12,color:'rgba(230,229,213,.6)',lineHeight:2.1,textDecoration:'none'}}>{l}</a>
                            ))}
                        </div>

                        {/* Info */}
                        <div>
                            <h4 style={{fontSize:11,fontWeight:600,color:C.sand,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:14}}>Informasi</h4>
                            {['Tentang Kami','Syarat & Ketentuan','Kebijakan Privasi','Lokasi Toko'].map(l => (
                                <a key={l} href="#" className="kkb-footer-link" style={{display:'block',fontSize:12,color:'rgba(230,229,213,.6)',lineHeight:2.1,textDecoration:'none'}}>{l}</a>
                            ))}
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 style={{fontSize:11,fontWeight:600,color:C.sand,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:14}}>Kontak</h4>
                            {[
                                { Icon:MapPin, text:'Jl. Sudut Pandang No 51, Yogyakarta' },
                                { Icon:MapPin, text:'Jl. Malioboro No 12, Yogyakarta' },
                                { Icon:Phone,  text:'+62 8533-6915376' },
                                { Icon:Mail,   text:'hello@kalakarsa.com' },
                            ].map(({Icon,text},i) => (
                                <div key={i} style={{display:'flex',alignItems:'flex-start',gap:7,marginBottom:8}}>
                                    <Icon size={12} style={{color:C.sand,marginTop:2,flexShrink:0}}/>
                                    <span style={{fontSize:11,color:'rgba(230,229,213,.6)',lineHeight:1.6}}>{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{borderTop:'1px solid rgba(230,229,213,.1)',padding:'16px 0',textAlign:'center',fontSize:11,color:'rgba(230,229,213,.35)'}}>
                        ©️ 2026 Kala Karsa Bakery. All rights reserved.
                    </div>
                </footer>

            </div>{/* end kkb-root */}

            {/* ── Cart Drawer ── */}
            <Sheet open={cartOpen} onOpenChange={setCartOpen}>
                <SheetContent className="w-full sm:max-w-md p-0 flex flex-col" style={{background:C.cream,borderLeft:`1px solid rgba(53,6,22,.12)`}}>
                    <SheetHeader style={{padding:'18px 20px',borderBottom:`1px solid rgba(53,6,22,.1)`}}>
                        <SheetTitle style={{display:'flex',alignItems:'center',gap:8,fontSize:13,fontWeight:700,color:C.wine}}>
                            <ShoppingCart size={17} style={{color:C.tan}}/> Keranjang Belanja Anda
                        </SheetTitle>
                    </SheetHeader>

                    <div style={{padding:'16px 20px',overflowY:'auto',flex:1,maxHeight:'50vh'}}>
                        {cartItems.length === 0 ? (
                            <div style={{textAlign:'center',padding:'48px 0'}}>
                                <div style={{width:48,height:48,background:'rgba(53,6,22,.07)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 12px',color:C.tan}}>
                                    <ShoppingCart size={20}/>
                                </div>
                                <h4 style={{fontWeight:700,color:C.wine,fontSize:12,marginBottom:4}}>Keranjang Masih Kosong</h4>
                                <p style={{fontSize:10,color:C.tan}}>Tambahkan produk Kala Karsa Bakery untuk berbelanja.</p>
                            </div>
                        ) : cartItems.map(item => (
                            <div key={item.id} style={{display:'flex',gap:14,borderBottom:`1px solid rgba(53,6,22,.07)`,paddingBottom:14,marginBottom:14}}>
                                <div style={{width:54,height:54,borderRadius:10,overflow:'hidden',background:C.sand,flexShrink:0}}>
                                    <img src={item.product.cover_url} alt={item.product.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                                </div>
                                <div style={{flex:1}}>
                                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
                                        <div>
                                            <h5 style={{fontWeight:700,fontSize:11,color:C.wine,marginBottom:2}}>{item.product.name}</h5>
                                            <span style={{fontSize:12,fontWeight:800,color:C.wine}}>{formatIDR(item.product.price)}</span>
                                        </div>
                                        <button onClick={()=>handleRemoveItem(item.id)} style={{background:'none',border:'none',cursor:'pointer',color:C.tan,padding:2,display:'flex'}}>
                                            <X size={13}/>
                                        </button>
                                    </div>
                                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                                        <div style={{display:'flex',alignItems:'center',gap:6,background:'rgba(53,6,22,.06)',border:`1px solid rgba(53,6,22,.1)`,borderRadius:8,padding:3}}>
                                            <button onClick={()=>handleUpdateQuantity(item.id,item.quantity-1,item.product.stock)} style={{background:'none',border:'none',cursor:'pointer',color:C.tan,display:'flex',padding:'1px 3px'}}>
                                                <Minus size={11}/>
                                            </button>
                                            <span style={{fontSize:11,fontWeight:800,color:C.wine,minWidth:16,textAlign:'center'}}>{item.quantity}</span>
                                            <button onClick={()=>handleUpdateQuantity(item.id,item.quantity+1,item.product.stock)} style={{background:'none',border:'none',cursor:'pointer',color:C.tan,display:'flex',padding:'1px 3px'}}>
                                                <Plus size={11}/>
                                            </button>
                                        </div>
                                        <span style={{fontSize:9,color:C.tan}}>Stok: {item.product.stock}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {cartItems.length > 0 && (
                        <div style={{background:'rgba(53,6,22,.04)',borderTop:`1px solid rgba(53,6,22,.09)`,padding:'16px 20px'}}>
                            {/* Notes */}
                            <div style={{marginBottom:12}}>
                                <label style={{fontSize:9,fontWeight:700,color:C.tan,textTransform:'uppercase',letterSpacing:'0.1em',display:'block',marginBottom:5}}>Catatan Pesanan</label>
                                <input type="text" placeholder="Tulis instruksi pesanan..." value={notes} onChange={e=>setNotes(e.target.value)}
                                    style={{width:'100%',padding:'7px 11px',borderRadius:9,border:`1.5px solid rgba(53,6,22,.12)`,background:'rgba(255,255,255,.7)',fontSize:11,color:C.wine,outline:'none',fontFamily:'\'DM Sans\',sans-serif'}}/>
                            </div>

                            {/* Coupon */}
                            {isLoggedIn && userCoupons.length > 0 && (
                                <div style={{marginBottom:12}}>
                                    <label style={{fontSize:9,fontWeight:700,color:C.tan,textTransform:'uppercase',letterSpacing:'0.1em',display:'block',marginBottom:5}}>
                                        🎟️ Gunakan Kupon
                                    </label>
                                    <select value={selectedCouponId||''} onChange={e=>setSelectedCouponId(e.target.value?Number(e.target.value):null)}
                                        style={{width:'100%',padding:'7px 11px',borderRadius:9,border:`1.5px solid rgba(53,6,22,.12)`,background:'rgba(255,255,255,.7)',fontSize:11,color:C.wine,fontFamily:'\'DM Sans\',sans-serif'}}>
                                        <option value="">-- Pilih Voucher Diskon --</option>
                                        {userCoupons.map(uc=>(
                                            <option key={uc.id} value={uc.id}>
                                                {uc.coupon.code} - {uc.coupon.discount_type==='percentage'?`${uc.coupon.discount_value}%`:formatIDR(uc.coupon.discount_value)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Pickup */}
                            <div style={{marginBottom:14}}>
                                <label style={{fontSize:9,fontWeight:700,color:C.tan,textTransform:'uppercase',letterSpacing:'0.1em',display:'block',marginBottom:8}}>Pilih Lokasi Pengambilan</label>
                                {[
                                    {val:'sudut',   label:'Toko Utama',       addr:'Jl. Sudut Pandang No 51, Yogyakarta'},
                                    {val:'malioboro',label:'Cabang Malioboro', addr:'Jl. Malioboro No 12, Yogyakarta'},
                                ].map(opt => (
                                    <label key={opt.val} style={{
                                        display:'flex',alignItems:'flex-start',gap:10,
                                        padding:'10px 12px',borderRadius:10,cursor:'pointer',marginBottom:6,
                                        border:`1.5px solid ${pickupLocation===opt.val?C.rose:'rgba(53,6,22,.1)'}`,
                                        background: pickupLocation===opt.val?'rgba(153,77,71,.07)':'rgba(255,255,255,.6)',
                                        transition:'border-color .2s,background .2s',
                                    }}>
                                        <input type="radio" name="pickup" value={opt.val} checked={pickupLocation===opt.val as any} onChange={()=>setPickupLocation(opt.val as any)} style={{marginTop:2,accentColor:C.rose}}/>
                                        <div>
                                            <span style={{fontSize:12,fontWeight:600,color:C.wine,display:'block'}}>{opt.label}</span>
                                            <span style={{fontSize:10,color:C.tan}}>{opt.addr}</span>
                                        </div>
                                    </label>
                                ))}
                            </div>

                            {/* Totals */}
                            <div style={{borderTop:`1px dashed rgba(53,6,22,.12)`,paddingTop:12,marginBottom:14}}>
                                {[
                                    {label:'Subtotal Produk', val:formatIDR(subtotal), muted:true},
                                    ...(discountAmount>0?[{label:'Potongan Diskon',val:`-${formatIDR(discountAmount)}`,muted:false,green:true}]:[]),
                                    ...(isMember?[{label:'🪙 Reward Points',val:`+${pointsEarned} Poin`,muted:true}]:[]),
                                ].map((row,i)=>(
                                    <div key={i} style={{display:'flex',justifyContent:'space-between',fontSize:11,marginBottom:5,color:(row as any).green?'#2d7a3a':C.tan}}>
                                        <span>{row.label}</span>
                                        <span style={{fontWeight:600}}>{row.val}</span>
                                    </div>
                                ))}
                                <div style={{display:'flex',justifyContent:'space-between',fontSize:13,fontWeight:800,color:C.wine,marginTop:8,paddingTop:8,borderTop:`1px solid rgba(53,6,22,.1)`}}>
                                    <span>Total Tagihan</span>
                                    <span>{formatIDR(totalAmount)}</span>
                                </div>
                            </div>

                            {/* CTA */}
                            <button onClick={handleCheckout} style={{
                                width:'100%',padding:'13px',borderRadius:12,
                                background:`linear-gradient(135deg, ${C.wine}, ${C.brick})`,
                                color:C.cream,border:'none',cursor:'pointer',
                                fontSize:13,fontWeight:700,
                                display:'flex',alignItems:'center',justifyContent:'center',gap:8,
                                fontFamily:'\'DM Sans\',sans-serif',
                                boxShadow:`0 6px 18px rgba(53,6,22,.28)`,
                                transition:'transform .15s,box-shadow .15s',
                            }}
                                onMouseEnter={e=>{e.currentTarget.style.transform='scale(1.01)';e.currentTarget.style.boxShadow=`0 8px 24px rgba(53,6,22,.35)`}}
                                onMouseLeave={e=>{e.currentTarget.style.transform='scale(1)';e.currentTarget.style.boxShadow=`0 6px 18px rgba(53,6,22,.28)`}}
                            >
                                {isLoggedIn ? <>Lanjut ke Checkout <ArrowRight size={14}/></> : <>Log in untuk Checkout <ArrowRight size={14}/></>}
                            </button>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
            {/* ── Product Detail Modal ── */}
            {selectedProduct && (
                <div
                    onClick={()=>setSelectedProduct(null)}
                    style={{
                        position:'fixed',inset:0,zIndex:999,
                        background:'rgba(53,6,22,.5)',
                        backdropFilter:'blur(8px)',
                        display:'flex',alignItems:'center',justifyContent:'center',
                        padding:'20px',
                    }}
                >
                    <div
                        onClick={e=>e.stopPropagation()}
                        style={{
                            background:C.cream,
                            borderRadius:24,
                            width:'100%',
                            maxWidth:960,
                            maxHeight:'90vh',
                            overflowY:'auto',
                            boxShadow:'0 32px 80px rgba(53,6,22,.32)',
                            position:'relative',
                            display:'flex',
                            flexDirection:'row',
                        }}
                    >
                        {/* ── Left: Image ── */}
                        <div style={{
                            flex:'0 0 48%',
                            position:'relative',
                            background:`linear-gradient(145deg, ${C.sand}33, ${C.cream})`,
                            borderRadius:'24px 0 0 24px',
                            overflow:'hidden',
                            display:'flex',alignItems:'center',justifyContent:'center',
                            minHeight:420,
                        }}>
                            <img
                                src={selectedProduct.cover_url}
                                alt={selectedProduct.name}
                                style={{width:'100%',height:'100%',objectFit:'cover',position:'absolute',inset:0}}
                            />
                            {/* Stock badge */}
                            {selectedProduct.stock <= 5 && selectedProduct.stock > 0 && (
                                <div style={{
                                    position:'absolute',top:16,left:16,
                                    background:C.wine,color:C.cream,
                                    fontSize:10,fontWeight:700,
                                    padding:'4px 12px',borderRadius:99,
                                    letterSpacing:'0.06em',
                                }}>
                                    Sisa {selectedProduct.stock}
                                </div>
                            )}
                            {selectedProduct.stock <= 0 && (
                                <div style={{
                                    position:'absolute',inset:0,
                                    background:'rgba(0,0,0,.5)',
                                    display:'flex',alignItems:'center',justifyContent:'center',
                                }}>
                                    <span style={{
                                        background:C.wine,color:C.cream,
                                        fontSize:12,fontWeight:700,
                                        padding:'6px 18px',borderRadius:99,
                                    }}>Stok Habis</span>
                                </div>
                            )}
                        </div>

                        {/* ── Right: Detail ── */}
                        <div style={{
                            flex:1,
                            padding:'36px 32px 32px',
                            display:'flex',flexDirection:'column',
                            gap:0,
                            overflowY:'auto',
                        }}>
                            {/* Close */}
                            <button onClick={()=>setSelectedProduct(null)} style={{
                                position:'absolute',top:16,right:16,zIndex:10,
                                background:'rgba(53,6,22,.1)',border:'none',
                                borderRadius:'50%',width:34,height:34,
                                display:'flex',alignItems:'center',justifyContent:'center',
                                cursor:'pointer',color:C.wine,
                            }}>
                                <X size={15}/>
                            </button>

                            {/* Category + Best tag */}
                            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                                {selectedProduct.metadata?.category && (
                                    <span style={{
                                        fontSize:10,fontWeight:700,color:C.rose,
                                        letterSpacing:'0.08em',textTransform:'uppercase',
                                    }}>
                                        {selectedProduct.metadata.category}
                                    </span>
                                )}
                            </div>

                            {/* Name */}
                            <h2 style={{
                                fontFamily:"'Playfair Display',serif",
                                fontSize:26,fontWeight:800,color:C.wine,
                                lineHeight:1.2,marginBottom:10,
                            }}>
                                {selectedProduct.name}
                            </h2>

                            {/* Rating */}
                            <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:16}}>
                                {[...Array(5)].map((_,i)=>(
                                    <Star key={i} size={13} fill="#d4a843" color="#d4a843"/>
                                ))}
                                <span style={{fontSize:12,color:C.tan}}>
                                    {getProductStats(selectedProduct).average}/5 ({getProductStats(selectedProduct).count} ulasan)
                                </span>
                            </div>

                            {/* Price */}
                            <div style={{
                                fontSize:28,fontWeight:900,color:C.wine,
                                marginBottom:16,letterSpacing:'-0.01em',
                            }}>
                                {formatIDR(selectedProduct.price)}
                            </div>

                            {/* Divider */}
                            <div style={{height:'0.5px',background:'rgba(53,6,22,.1)',marginBottom:16}}/>

                            {/* Description */}
                            {selectedProduct.description ? (
                                <p style={{
                                    fontSize:13,color:C.brick,lineHeight:1.85,
                                    marginBottom:16,
                                }}>
                                    {selectedProduct.description}
                                </p>
                            ) : (
                                <p style={{fontSize:13,color:C.tan,fontStyle:'italic',marginBottom:16}}>
                                    Belum ada deskripsi untuk produk ini.
                                </p>
                            )}

                            {/* Features */}
                            <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:20}}>
                                {[
                                    {icon:'🪙', label:'Reward Points', val:`+${Math.floor(Number(selectedProduct.price)/10000)} Poin setiap pembelian`},
                                    {icon:'📦', label:'Stok', val:selectedProduct.stock<=0?'Habis':`${selectedProduct.stock} unit tersedia`},
                                    {icon:'🏷️', label:'SKU', val:selectedProduct.sku},
                                ].map((f,i)=>(
                                    <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10}}>
                                        <span style={{fontSize:15,marginTop:1}}>{f.icon}</span>
                                        <div>
                                            <span style={{fontSize:11,color:C.tan,fontWeight:500}}>{f.label} · </span>
                                            <span style={{fontSize:12,color:C.wine,fontWeight:600}}>{f.val}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Divider */}
                            <div style={{height:'0.5px',background:'rgba(53,6,22,.1)',marginBottom:20}}/>

                            {/* Quantity */}
                            {selectedProduct.stock > 0 && (
                                <div style={{marginBottom:20}}>
                                    <div style={{fontSize:12,fontWeight:600,color:C.wine,marginBottom:10,textTransform:'uppercase',letterSpacing:'0.06em'}}>
                                        Jumlah
                                    </div>
                                    <div style={{display:'flex',alignItems:'center',gap:0,width:'fit-content',border:`1.5px solid rgba(53,6,22,.15)`,borderRadius:12,overflow:'hidden'}}>
                                        <button
                                            onClick={()=>setModalQty(q=>Math.max(1,q-1))}
                                            style={{
                                                width:40,height:40,background:'none',border:'none',
                                                cursor:'pointer',color:C.wine,fontSize:18,
                                                display:'flex',alignItems:'center',justifyContent:'center',
                                                transition:'background .15s',
                                            }}
                                            onMouseEnter={e=>e.currentTarget.style.background='rgba(53,6,22,.06)'}
                                            onMouseLeave={e=>e.currentTarget.style.background='none'}
                                        >
                                            <Minus size={14}/>
                                        </button>
                                        <span style={{
                                            width:44,textAlign:'center',
                                            fontSize:15,fontWeight:700,color:C.wine,
                                            borderLeft:`1px solid rgba(53,6,22,.1)`,
                                            borderRight:`1px solid rgba(53,6,22,.1)`,
                                            padding:'10px 0',
                                        }}>
                                            {modalQty}
                                        </span>
                                        <button
                                            onClick={()=>setModalQty(q=>Math.min(selectedProduct.stock,q+1))}
                                            style={{
                                                width:40,height:40,background:'none',border:'none',
                                                cursor:'pointer',color:C.wine,fontSize:18,
                                                display:'flex',alignItems:'center',justifyContent:'center',
                                                transition:'background .15s',
                                            }}
                                            onMouseEnter={e=>e.currentTarget.style.background='rgba(53,6,22,.06)'}
                                            onMouseLeave={e=>e.currentTarget.style.background='none'}
                                        >
                                            <Plus size={14}/>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* CTA Buttons */}
                            {selectedProduct.stock > 0 ? (
                                <div style={{display:'flex',flexDirection:'column',gap:10}}>
                                    <button
                                        onClick={()=>{
                                            for(let i=0;i<modalQty;i++) handleAddToCart(selectedProduct,true);
                                            setSelectedProduct(null);
                                        }}
                                        style={{
                                            width:'100%',padding:'14px',borderRadius:14,
                                            border:'none',
                                            background:`linear-gradient(135deg, ${C.wine}, ${C.brick})`,
                                            color:C.cream,
                                            fontSize:14,fontWeight:700,cursor:'pointer',
                                            fontFamily:"'DM Sans',sans-serif",
                                            boxShadow:`0 6px 20px rgba(53,6,22,.28)`,
                                            display:'flex',alignItems:'center',justifyContent:'center',gap:8,
                                            transition:'transform .15s',
                                        }}
                                        onMouseEnter={e=>e.currentTarget.style.transform='scale(1.02)'}
                                        onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
                                    >
                                        Beli Sekarang
                                    </button>
                                    <button
                                        onClick={()=>{
                                            for(let i=0;i<modalQty;i++) handleAddToCart(selectedProduct,false);
                                            setSelectedProduct(null);
                                        }}
                                        style={{
                                            width:'100%',padding:'13px',borderRadius:14,
                                            border:`1.5px solid rgba(53,6,22,.2)`,
                                            background:'transparent',color:C.wine,
                                            fontSize:14,fontWeight:600,cursor:'pointer',
                                            fontFamily:"'DM Sans',sans-serif",
                                            transition:'background .15s',
                                        }}
                                        onMouseEnter={e=>e.currentTarget.style.background='rgba(53,6,22,.05)'}
                                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                                    >
                                        Tambah ke Keranjang
                                    </button>
                                </div>
                            ) : (
                                <button disabled style={{
                                    width:'100%',padding:'14px',borderRadius:14,
                                    border:'none',background:'rgba(53,6,22,.08)',
                                    color:C.tan,fontSize:14,fontWeight:600,cursor:'not-allowed',
                                }}>
                                    Stok Habis
                                </button>
                            )}

                            {/* Shipping info */}
                            <div style={{
                                marginTop:20,
                                padding:'14px 16px',
                                background:'rgba(53,6,22,.04)',
                                borderRadius:12,
                                fontSize:12,color:C.tan,lineHeight:1.8,
                            }}>
                                <div style={{fontWeight:600,color:C.wine,marginBottom:4}}>Pengambilan</div>
                                <div>📍 Jl. Sudut Pandang No 51, Yogyakarta</div>
                                <div>📍 Jl. Malioboro No 12, Yogyakarta</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
