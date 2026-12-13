import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, RefreshCw, ShieldCheck, Ticket, Users } from "lucide-react";
import { api } from "./api.js";

const USER_ID = "demo-user";
const currency = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const dateText = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" });

export default function App() {
  const [events, setEvents] = useState([]);
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]);
  const [booking, setBooking] = useState(null);
  const [seconds, setSeconds] = useState(120);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const chosen = useMemo(() => seats.filter(s => selected.includes(s.id)), [seats, selected]);
  const total = chosen.reduce((sum, s) => sum + s.price, 0);

  async function loadEvents() {
    try { setEvents((await api.events()).events); } catch (e) { setError(e.message); }
  }
  async function loadSeats(id) { setSeats((await api.seats(id)).seats); }
  useEffect(() => { loadEvents(); }, []);

  useEffect(() => {
    if (booking?.status !== "PENDING") return;
    const timer = setInterval(async () => {
      const left = Math.max(0, Math.ceil((new Date(booking.expiresAt).getTime() - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) {
        clearInterval(timer);
        try {
          const data = await api.booking(booking.id, USER_ID);
          setBooking(data.booking); setSelected([]); await loadSeats(booking.eventId);
          setError("Your seat hold expired. Please select seats again.");
        } catch (e) { setError(e.message); }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [booking?.id, booking?.status, booking?.expiresAt]);

  async function openEvent(item) {
    setEvent(item); setSelected([]); setBooking(null); setError(""); setSuccess(false);
    try { await loadSeats(item.id); } catch (e) { setError(e.message); }
  }
  function toggleSeat(seat) {
    if (seat.status !== "AVAILABLE" || booking?.status === "PENDING") return;
    setSelected(current => current.includes(seat.id) ? current.filter(id => id !== seat.id) : [...current, seat.id]);
  }
  async function reserve() {
    setBusy(true); setError("");
    try {
      const data = await api.create({ eventId: event.id, userId: USER_ID, seatIds: selected });
      setBooking(data.booking); setSeconds(120); await loadSeats(event.id);
    } catch (e) { setError(e.message); setSelected([]); await loadSeats(event.id); }
    finally { setBusy(false); }
  }
  async function confirm() {
    setBusy(true); setError("");
    try {
      const data = await api.confirm(booking.id, USER_ID);
      setBooking(data.booking); setSuccess(true); await loadSeats(event.id); await loadEvents();
    } catch (e) { setError(e.message); await loadSeats(event.id); }
    finally { setBusy(false); }
  }
  async function refresh() { if (event) await loadSeats(event.id); }
  function home() { setEvent(null); setSeats([]); setSelected([]); setBooking(null); setError(""); setSuccess(false); loadEvents(); }

  return <div className="shell">
    <header className="nav">
      <button className="logo" onClick={home}><span className="logo-icon"><Ticket size={18}/></span> seatline<span className="accent">.</span></button>
      <div className="nav-links"><a href="#events" onClick={home}>Discover</a><a href="#steps">How it works</a></div>
      <span className="secure"><ShieldCheck size={15}/> Secure checkout</span>
    </header>
    {!event ? <>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">✳ &nbsp; EXPERIENCES WORTH SHOWING UP FOR</span>
          <h1>Be there for<br/><em>the moments</em><span className="accent">.</span></h1>
          <p>From live music to big ideas, find experiences worth stepping out for.</p>
          <a className="button dark" href="#events">Explore events <ArrowRight size={17}/></a>
        </div>
        <div className="hero-visual"><div className="orbit orbit1"/><div className="orbit orbit2"/>
          <div className="ticket-art"><span>ADMIT ONE · 2027</span><div className="sun"/><div className="mountain m1"/><div className="mountain m2"/><strong>Make a<br/>night of it.</strong></div>
          <div className="floating"><Check size={15}/> Good plans. Great stories.</div>
        </div>
        <div className="hero-foot"><span>SCROLL TO DISCOVER</span><span>MADE FOR GOING OUT ✳</span></div>
      </section>
      <section className="events section" id="events">
        <div className="section-head"><div><span className="eyebrow">✳ &nbsp; THE GOOD STUFF</span><h2>Find your <em>thing.</em></h2></div><span className="count">{events.length} EXPERIENCES</span></div>
        <div className="event-grid">{events.map((item, i) => <article className="event-card" key={item.id}>
          <div className={`poster poster-${i % 3}`}><span className="poster-top">{item.category}</span><span className="poster-title">{["FEEL THE SOUND","HA HA HA","NEXT IS NOW"][i % 3]}</span><span className="poster-date">LIVE<br/>2027</span></div>
          <div className="event-info"><div className="meta"><span><CalendarDays size={14}/> {dateText(item.date)}</span><span><MapPin size={14}/> {item.city}</span></div>
            <h3>{item.name}</h3><p>{item.description}</p>
            <div className="event-bottom"><div><small>STARTING FROM</small><strong>{currency(item.price)}</strong></div><button className="circle-btn" onClick={() => openEvent(item)} aria-label={"Book " + item.name}><ArrowRight size={18}/></button></div>
            <span className="availability">● &nbsp;{item.availableSeats} seats available</span>
          </div></article>)}</div>
      </section>
      <section className="steps section" id="steps"><span className="eyebrow">✳ &nbsp; NO FUSS, JUST FUN</span><h2>Three steps to <em>there.</em></h2>
        <div className="step-grid"><div><b>01</b><strong>Find your event</strong><p>Pick something that makes your calendar exciting.</p></div><div><b>02</b><strong>Choose your seats</strong><p>Pick your spot. We’ll hold it while you check out.</p></div><div><b>03</b><strong>You’re in</strong><p>Confirm your booking and get ready to go.</p></div></div>
      </section>
    </> : <main className="booking section">
      <button className="back" onClick={home}><ArrowLeft size={15}/> All experiences</button>
      <div className="booking-head"><div><span className="eyebrow">✳ &nbsp; YOUR NIGHT OUT</span><h1>{event.name}<span className="accent">.</span></h1><div className="meta large"><span><CalendarDays size={15}/> {dateText(event.date)} · {event.time}</span><span><MapPin size={15}/> {event.venue}, {event.city}</span></div></div><div className="starting"><small>FROM</small><strong>{currency(event.price)}</strong><span>per person</span></div></div>
      <div className="booking-grid"><section className="seat-panel"><div className="panel-head"><div><h2>Pick your seats</h2><p>Choose your favourite spot in the house.</p></div><button className="refresh" onClick={refresh}><RefreshCw size={14}/> Refresh</button></div>
        <div className="legend"><span><i className="available-key"/> Available</span><span><i className="selected-key"/> Selected</span><span><i className="booked-key"/> Booked / held</span></div>
        <div className="stage">STAGE</div><div className="seat-grid">{seats.map(seat => {
          const active = selected.includes(seat.id);
          const status = active ? "selected" : seat.status === "AVAILABLE" ? "available" : "unavailable";
          return <button key={seat.id} className={"seat " + status} title={seat.status} disabled={seat.status !== "AVAILABLE" || booking?.status === "PENDING"} onClick={() => toggleSeat(seat)}>{seat.number}</button>;
        })}</div><div className="seat-note"><Users size={14}/> Seats are held for 2 minutes after you continue.</div>
      </section>
      <aside className="summary"><div className="summary-title">YOUR ORDER <Ticket size={17}/></div>
        {booking?.status === "PENDING" ? <div className="hold"><strong><Clock3 size={16}/> Seats held for you</strong><p>Complete your booking before the timer runs out.</p><div className="timer">{String(Math.floor(seconds/60)).padStart(2,"0")}:{String(seconds%60).padStart(2,"0")} <small>remaining</small></div></div>
          : booking?.status === "CONFIRMED" ? <div className="confirmed"><Check size={17}/> Booking confirmed</div>
          : <div className="empty"><Ticket size={25}/><p>Your seats will show up here.</p><small>Select one or more seats to get started.</small></div>}
        <div className="summary-seats">{(booking ? booking.seats : chosen).map(s => <div key={s.id}><span>Seat {s.number}</span><b>{currency(s.price)}</b></div>)}</div>
        <div className="total"><span>Total</span><strong>{currency(booking ? booking.totalAmount : total)}</strong></div>
        {booking?.status === "PENDING" ? <button className="button dark full" disabled={busy} onClick={confirm}>{busy ? "Processing..." : "Confirm & pay"} <ArrowRight size={17}/></button>
          : booking?.status === "CONFIRMED" ? <button className="button dark full" onClick={home}>Explore more events <ArrowRight size={17}/></button>
          : <button className="button dark full" disabled={busy || !selected.length} onClick={reserve}>{busy ? "Holding seats..." : "Continue"} <ArrowRight size={17}/></button>}
        <div className="checkout-safe"><ShieldCheck size={14}/> Safe and secure checkout</div>
        {error && <div className="error" role="alert">{error}</div>}
      </aside></div>
      <div className="booking-foot"><span>SEATLINE / {event.category}</span><span>GOOD PLANS START HERE ✳</span></div>
    </main>}
    {success && booking && <div className="modal-bg"><div className="modal"><div className="success-icon"><Check size={25}/></div><span className="eyebrow">IT’S OFFICIAL</span><h2>You're <em>going.</em></h2><p>Your booking is confirmed. That’s one good plan made.</p><div className="reference"><small>BOOKING REFERENCE</small><strong>{booking.id.toUpperCase()}</strong></div><div className="receipt"><span>{event.name}</span><span>{booking.seats.map(s => s.number).join(", ")}</span><b>{currency(booking.totalAmount)}</b></div><button className="button dark full" onClick={() => setSuccess(false)}>Done <Check size={17}/></button></div></div>}
    <footer className="footer"><button className="logo" onClick={home}><span className="logo-icon"><Ticket size={17}/></span> seatline<span className="accent">.</span></button><span>MADE FOR THE MOMENTS THAT MATTER.</span><span>© 2027 SEATLINE</span></footer>
  </div>;
}