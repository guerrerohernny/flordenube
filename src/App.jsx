import React, { useEffect, useMemo, useState } from 'react'
import { Clock3, Coffee, MapPin, Menu as MenuIcon, Minus, Plus, Send, ShoppingBag, X, Copy, Check, ChevronRight, Sparkles } from 'lucide-react'
import { business } from './data/config'
import { categories, menu } from './data/menu'


function InstagramIcon({ size = 18, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

const money = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)

function getLocalParts() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: business.timezone,
    weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date())
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]))
  const week = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }
  return { day: week[map.weekday], hour: Number(map.hour), minute: Number(map.minute) }
}

const toMinutes = (hhmm) => {
  const [h,m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function getPickupState() {
  const now = getLocalParts()
  const today = business.businessHours[now.day]
  const current = now.hour * 60 + now.minute
  if (today && current >= toMinutes(today.open) && current < toMinutes(today.close)) {
    const max = toMinutes(today.close) - current - business.lastOrderBufferMinutes
    const intervals = business.pickupIntervals.filter(v => v <= max)
    if (intervals.length) return { open:true, dayOffset:0, intervals }
  }
  for (let add = 1; add <= 7; add++) {
    const d = (now.day + add) % 7
    if (business.businessHours[d]) return { open:false, dayOffset:add, day:d, hours:business.businessHours[d] }
  }
  return { open:false, dayOffset:1, day:(now.day+1)%7, hours:null }
}

const dayNames = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado']

function App() {
  const [cart, setCart] = useState([])
  const [activeCategory, setActiveCategory] = useState('featured')
  const [selected, setSelected] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [name, setName] = useState(() => localStorage.getItem('fdn_customer_name') || '')
  const [pickup, setPickup] = useState(null)
  const [copied, setCopied] = useState(false)

  const pickupState = useMemo(() => getPickupState(), [checkoutOpen])
  const total = cart.reduce((sum, item) => sum + item.total, 0)
  const count = cart.reduce((sum, item) => sum + item.qty, 0)

  useEffect(() => {
    if (name.trim()) localStorage.setItem('fdn_customer_name', name.trim())
  }, [name])

  const visibleMenu = activeCategory === 'featured'
    ? menu.filter(i => i.featured)
    : menu.filter(i => i.category === activeCategory)

  function addToCart(product, variant, extras) {
    const extrasTotal = extras.reduce((s,e) => s + e.price, 0)
    const signature = `${product.id}-${variant.id}-${extras.map(e=>e.id).sort().join(',')}`
    setCart(current => {
      const found = current.find(i => i.signature === signature)
      if (found) return current.map(i => i.signature === signature ? {...i, qty:i.qty+1, total:(i.unitPrice)*(i.qty+1)} : i)
      const unitPrice = variant.price + extrasTotal
      return [...current, { signature, product, variant, extras, unitPrice, qty:1, total:unitPrice }]
    })
    setSelected(null)
  }

  function changeQty(signature, delta) {
    setCart(current => current.flatMap(item => {
      if (item.signature !== signature) return [item]
      const qty = item.qty + delta
      return qty <= 0 ? [] : [{...item, qty, total:item.unitPrice * qty}]
    }))
  }

  function checkout() {
    setCartOpen(false)
    setCheckoutOpen(true)
    if (pickupState.open) setPickup(pickupState.intervals[0] || null)
    else setPickup(pickupState.hours?.open || '08:30')
  }

  function whatsappMessage() {
    const lines = cart.map(item => {
      const extraText = item.extras.length ? `\n   Extras: ${item.extras.map(e=>e.name).join(', ')}` : ''
      return `${item.qty} × ${item.product.name}\n   ${item.variant.label}${extraText}\n   ${money(item.total)}`
    }).join('\n\n')
    const pickupText = pickupState.open
      ? `Hoy · en aproximadamente ${pickup} min`
      : `${dayNames[pickupState.day]} · ${pickup}`
    return `Hola Flor de Nube ☕\n\nQuiero confirmar un pedido desde su página.\n\n*Pedido para:* ${name || 'Cliente'}\n*Recolección:* ${pickupText}\n\n${lines}\n\n*Total:* ${money(total)}\n\nRealizaré la transferencia y adjuntaré mi comprobante en este chat. Entiendo que el pedido se prepara una vez confirmado el pago.`
  }

  const sendWhatsApp = () => {
    if (!name.trim()) return
    window.open(`https://wa.me/${business.whatsapp}?text=${encodeURIComponent(whatsappMessage())}`, '_blank')
  }

  const copyClabe = async () => {
    if (!business.payment.accountNumber) return
    await navigator.clipboard.writeText(business.payment.accountNumber)
    setCopied(true)
    setTimeout(()=>setCopied(false), 1800)
  }

  return <div className="site-shell">
    <header className="topbar">
      <a href="#inicio" className="brand-mark" aria-label="Flor de Nube">Flor <span>de</span> nube</a>
      <nav className="desktop-nav">
        <a href="#menu">Menú</a><a href="#experiencia">Especialidad</a><a href="#tienda">Tienda</a><a href="#visitanos">Visítanos</a>
      </nav>
      <button className="cart-pill" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/><span>{count || 'Pedido'}</span>{count>0 && <b>{money(total)}</b>}</button>
    </header>

    <main>
      <section id="inicio" className="hero">
        <img src="/images/hero-coffee.jpeg" alt="Bebida de Flor de Nube" className="hero-image" />
        <div className="hero-overlay" />
        <div className="hero-copy">
          <p className="eyebrow">Café de especialidad & repostería</p>
          <h1>Primero<br/><em>un café.</em></h1>
          <p className="hero-note">Bebidas preparadas al momento, métodos de extracción y algo dulce para acompañar.</p>
          <div className="hero-actions"><a className="btn primary" href="#menu">Ver menú <ChevronRight size={18}/></a><a className="btn glass" href={business.maps} target="_blank">Cómo llegar <MapPin size={17}/></a></div>
        </div>
        <div className="hero-status"><span className="dot"/> Lunes a sábado · 8:30 am — 6:00 pm</div>
      </section>

      <section className="manifesto" id="experiencia">
        <p className="eyebrow rose">FLOR DE NUBE</p>
        <h2>Café de especialidad,<br/><em>sin complicarlo.</em></h2>
        <p>Ven por tu favorito, descubre un método nuevo o encuentra ese café que se vuelve parte de tu rutina.</p>
        <div className="photo-strip">
          <img src="/images/matcha.jpeg" alt="Matcha"/><img src="/images/latte.jpeg" alt="Latte"/><img src="/images/cold-brew.jpeg" alt="Cold brew"/>
        </div>
      </section>

      <section id="menu" className="menu-section">
        <div className="section-head"><div><p className="eyebrow rose">MENÚ INTERACTIVO</p><h2>¿Qué se te antoja hoy?</h2></div><p>Elige, personaliza y arma tu pedido. El total se calcula al instante.</p></div>
        <div className="category-scroll">
          {categories.map(cat => <button key={cat.id} className={activeCategory===cat.id?'active':''} onClick={()=>setActiveCategory(cat.id)}>{cat.label}</button>)}
        </div>
        <div className="product-grid">
          {visibleMenu.map(item => <button className="product-card" key={item.id} onClick={()=>setSelected(item)}>
            <div><span className="mini-label">{categories.find(c=>c.id===item.category)?.label}</span><h3>{item.name}</h3>{item.description && <p>{item.description}</p>}</div>
            <div className="product-price"><span>desde</span><strong>{money(Math.min(...item.variants.map(v=>v.price)))}</strong><Plus size={18}/></div>
          </button>)}
        </div>
      </section>

      <section className="methods">
        <div className="methods-copy"><p className="eyebrow">TU CAFÉ, A TU MANERA</p><h2>Un método cambia<br/>la experiencia.</h2><p>¿No sabes cuál elegir? Pídenos una recomendación. Chemex para una taza limpia y aromática, V60 para explorar matices y prensa francesa para más cuerpo.</p><a href="#menu" className="text-link">Explorar filtrados <ChevronRight size={17}/></a></div>
        <img src="/images/shop-photo.jpeg" alt="Flor de Nube" />
      </section>

      <section id="tienda" className="store-teaser">
        <Sparkles size={26}/><p className="eyebrow">PRÓXIMAMENTE</p><h2>El café también<br/>se prepara en casa.</h2><p>Muy pronto podrás encontrar aquí nuestros cafés, métodos, molinos y equipo seleccionado por Flor de Nube, con envíos a todo México.</p><button disabled>Tienda Flor de Nube · Próximamente</button>
      </section>

      <section id="visitanos" className="visit-section">
        <div className="visit-copy"><p className="eyebrow rose">VISÍTANOS</p><h2>Tu próxima taza<br/>está por aquí.</h2><div className="hours-card"><Clock3/><div><b>Lunes a sábado</b><span>8:30 am — 6:00 pm</span></div></div><div className="visit-actions"><a className="btn dark" href={business.maps} target="_blank">Cómo llegar <MapPin size={17}/></a><a className="btn outline" href={business.googleProfile} target="_blank">Ver en Google</a></div></div>
        <div className="map-wrap"><iframe title="Mapa Flor de Nube" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Flor%20de%20Nube%20Culiacan&output=embed"></iframe></div>
      </section>
    </main>

    <footer><div className="brand-mark large">Flor <span>de</span> nube</div><p>Primero un café.</p><div><a href={business.instagram} target="_blank"><InstagramIcon size={18}/> Instagram</a><a href={`https://wa.me/${business.whatsapp}`} target="_blank"><Send size={18}/> WhatsApp</a></div></footer>

    <div className="mobile-dock"><a href="#menu"><MenuIcon/>Menú</a><a href={business.maps} target="_blank"><MapPin/>Llegar</a><button onClick={()=>setCartOpen(true)}><ShoppingBag/>Pedido {count>0&&`· ${count}`}</button></div>

    {selected && <ProductModal product={selected} onClose={()=>setSelected(null)} onAdd={addToCart}/>}    
    {cartOpen && <CartDrawer cart={cart} total={total} onClose={()=>setCartOpen(false)} onQty={changeQty} onCheckout={checkout}/>}    
    {checkoutOpen && <CheckoutModal name={name} setName={setName} cart={cart} total={total} pickup={pickup} setPickup={setPickup} pickupState={pickupState} copied={copied} onCopy={copyClabe} onClose={()=>setCheckoutOpen(false)} onSend={sendWhatsApp}/>}    
  </div>
}

function ProductModal({product,onClose,onAdd}) {
  const [variant, setVariant] = useState(product.variants[0])
  const [extras, setExtras] = useState([])
  const toggle = e => setExtras(x => x.some(v=>v.id===e.id) ? x.filter(v=>v.id!==e.id) : [...x,e])
  const total = variant.price + extras.reduce((s,e)=>s+e.price,0)
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal product-modal"><button className="icon-btn close" onClick={onClose}><X/></button><p className="eyebrow rose">PERSONALIZA</p><h2>{product.name}</h2>{product.description&&<p className="muted">{product.description}</p>}<h4>Elige tu preparación</h4><div className="choice-list">{product.variants.map(v=><button key={v.id} className={variant.id===v.id?'chosen':''} onClick={()=>setVariant(v)}><span>{v.label}</span><b>{money(v.price)}</b></button>)}</div>{product.extras?.length>0&&<><h4>¿Algo extra?</h4><div className="choice-list extras">{product.extras.map(e=><button key={e.id} className={extras.some(x=>x.id===e.id)?'chosen':''} onClick={()=>toggle(e)}><span>{e.name}</span><b>+{money(e.price)}</b></button>)}</div></>}<button className="checkout-btn" onClick={()=>onAdd(product,variant,extras)}>Agregar · {money(total)}</button></div></div>
}

function CartDrawer({cart,total,onClose,onQty,onCheckout}) {
  return <div className="modal-backdrop drawer-bg" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><aside className="cart-drawer"><div className="drawer-head"><div><p className="eyebrow rose">TU PEDIDO</p><h2>Primero un café.</h2></div><button className="icon-btn" onClick={onClose}><X/></button></div>{cart.length===0?<div className="empty"><Coffee/><h3>Tu pedido está vacío</h3><p>Explora el menú y agrega algo rico.</p></div>:<><div className="cart-items">{cart.map(i=><div className="cart-item" key={i.signature}><div><h3>{i.product.name}</h3><p>{i.variant.label}</p>{i.extras.length>0&&<small>{i.extras.map(e=>e.name).join(' · ')}</small>}<b>{money(i.total)}</b></div><div className="qty"><button onClick={()=>onQty(i.signature,-1)}><Minus/></button><span>{i.qty}</span><button onClick={()=>onQty(i.signature,1)}><Plus/></button></div></div>)}</div><div className="cart-total"><span>Total estimado</span><strong>{money(total)}</strong></div><button className="checkout-btn" onClick={onCheckout}>Continuar pedido <ChevronRight/></button></>}</aside></div>
}

function CheckoutModal({name,setName,total,pickup,setPickup,pickupState,copied,onCopy,onClose,onSend}) {
  const noBank = !business.payment.accountNumber
  const nextDayText = pickupState.open ? 'Hoy' : `${dayNames[pickupState.day][0].toUpperCase()}${dayNames[pickupState.day].slice(1)}`
  const slots = []
  if (!pickupState.open && pickupState.hours) {
    const start = toMinutes(pickupState.hours.open)
    const end = toMinutes(pickupState.hours.close)
    for(let m=start;m<=end-30;m+=30) slots.push(`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`)
  }
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal checkout-modal"><button className="icon-btn close" onClick={onClose}><X/></button><p className="eyebrow rose">FINALIZAR PEDIDO</p><h2>{pickupState.open?'¿Cuándo pasas por él?':`Programa para el ${dayNames[pickupState.day]}`}</h2><label className="field"><span>¿A nombre de quién lo preparamos?</span><input autoComplete="name" placeholder="Tu nombre" value={name} onChange={e=>setName(e.target.value)}/></label><div className="pickup-box"><b>{nextDayText}</b>{pickupState.open?<div className="time-chips">{pickupState.intervals.map(m=><button className={pickup===m?'active':''} onClick={()=>setPickup(m)} key={m}>{m} min</button>)}</div>:<select value={pickup||''} onChange={e=>setPickup(e.target.value)}>{slots.map(s=><option key={s}>{s}</option>)}</select>}</div><div className="payment-card"><div><span>Total a transferir</span><strong>{money(total)}</strong></div><hr/><p className="eyebrow rose">TRANSFERENCIA</p>{noBank?<div className="pending-config">Los datos bancarios están pendientes de cargar en <code>src/data/config.js</code>.</div>:<><p><b>{business.payment.bank}</b><br/>{business.payment.accountHolder}</p><div className="clabe-row"><span>{business.payment.accountNumber}</span><button onClick={onCopy}>{copied?<Check/>:<Copy/>}{copied?'Copiada':'Copiar cuenta'}</button></div></>}<small>{business.payment.note}</small></div><button className="checkout-btn whatsapp" disabled={!name.trim()} onClick={onSend}><Send/> Enviar pedido por WhatsApp</button><p className="fineprint">Después de abrir WhatsApp, adjunta manualmente tu comprobante de transferencia. Flor de Nube confirmará tu pedido por ese medio.</p></div></div>
}

export default App
