'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { HOTEL_PRICES } from '@/lib/hotels';
import { ArrowDown, ArrowRight, CalendarDays, Check, ChevronDown, Compass, Globe2, Heart, MapPin, Menu, Search, ShieldCheck, SlidersHorizontal, Sparkles, Star, Users, X } from 'lucide-react';

const hotels = [
  { id: 'santorini', place: 'Santorini, Greece', name: 'Canaves Oia Suites', description: 'A little slice of paradise overlooking the Aegean Sea.', price: HOTEL_PRICES.santorini, rating: 4.9, reviews: '2,418', image: '/assets/generated/santorini-stay.webp', tag: 'Guest favorite', category: 'Greece', stays: '120+ stays' },
  { id: 'bali', place: 'Bali, Indonesia', name: 'The Ubud Village Resort', description: 'Find your calm among the palms and tropical gardens.', price: HOTEL_PRICES.bali, rating: 4.8, reviews: '1,862', image: '/assets/generated/bali-stay.webp', tag: 'Amazing views', category: 'Indonesia', stays: '240+ stays' },
  { id: 'amalfi', place: 'Amalfi Coast, Italy', name: 'Casa Angelina', description: 'Coastal charm and slow mornings on the Italian Riviera.', price: HOTEL_PRICES.amalfi, rating: 4.9, reviews: '1,245', image: '/assets/generated/amalfi-stay.webp', tag: 'Top rated', category: 'Italy', stays: '95+ stays' },
  { id: 'maldives', place: 'Maldives', name: 'The Nautilus Maldives', description: 'An unforgettable island escape, made just for you.', price: HOTEL_PRICES.maldives, rating: 4.9, reviews: '986', image: '/assets/generated/maldives-stay.webp', tag: 'Island escape', category: 'Maldives', stays: '85+ stays' },
];
type Hotel = typeof hotels[number];
type Modal = 'booking' | 'contact' | null;

const inputClass = 'w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring';
const labelClass = 'mb-1.5 block text-xs font-semibold text-foreground';
const today = () => new Date().toISOString().slice(0, 10);
const nextDay = (date: string) => {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() + 1);
  return value.toLocaleDateString('en-CA');
};

export default function TravelHome() {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState<Hotel>(hotels[0]);
  const [modal, setModal] = useState<Modal>(null);
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const results = hotels.filter((hotel) => `${hotel.name} ${hotel.place}`.toLowerCase().includes(query.toLowerCase().trim()) && (!maxPrice || hotel.price <= Number(maxPrice)) && (!minRating || hotel.rating >= Number(minRating)));
  const nights = checkIn && checkOut ? Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)) : 0;

  function search(event: FormEvent) {
    event.preventDefault();
    setQuery(location);
    document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
  }
  function chooseDestination(place: string) {
    setLocation(place);
    setQuery(place);
    document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
  }
  function openBooking(hotel: Hotel) { setSelected(hotel); setStatus(''); setModal('booking'); }
  async function submitInquiry(event: FormEvent<HTMLFormElement>, type: 'booking' | 'contact' | 'newsletter') {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const testCheckout = type === 'booking' && submitter?.value === 'checkout';
    setBusy(true);
    if (type === 'newsletter') setNewsletterStatus(''); else setStatus('');
    try {
      const response = await fetch(testCheckout ? '/api/checkout' : '/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, ...values, ...(type === 'booking' ? { hotelId: selected.id, checkIn, checkOut, guests: Number(guests) } : {}) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      if (testCheckout) { window.location.assign(data.url); return; }
      if (type === 'newsletter') { setNewsletterStatus('You’re on the list! Thanks for joining us.'); form.reset(); }
      else { setStatus(type === 'booking' ? 'Your booking request has been saved. It is not a confirmed reservation.' : 'Thanks for reaching out! Your message has been received.'); form.reset(); }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      if (type === 'newsletter') setNewsletterStatus(message); else setStatus(message);
    } finally { setBusy(false); }
  }

  return <div className="overflow-hidden bg-background">
    <header className="relative z-20 bg-card">
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 md:px-10">
        <a href="#top" className="flex items-center gap-2 text-xl font-extrabold tracking-[-0.06em] text-primary" aria-label="Travelista home"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Compass size={22} strokeWidth={2.2}/></span>TRAVELISTA<span className="text-primary">.</span></a>
        <nav className="hidden items-center gap-9 text-[13px] font-semibold text-foreground md:flex" aria-label="Main navigation"><a className="text-primary" href="#top">Home</a><a className="hover:text-primary" href="#destinations">Destinations</a><a className="hover:text-primary" href="#stays">Hotels</a><a className="hover:text-primary" href="#offers">Offers</a><button className="hover:text-primary" onClick={() => { setStatus(''); setModal('contact'); }}>Contact</button></nav>
        <div className="hidden items-center gap-5 md:flex"><span className="flex items-center gap-1.5 text-xs font-semibold"><Globe2 size={16}/> EN <ChevronDown size={13}/></span><a href="#stays" className="rounded-lg bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground">Explore stays <ArrowRight className="ml-1 inline" size={14}/></a></div>
        <button className="md:hidden" aria-label="Toggle navigation" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      </div>
      {menu && <nav className="absolute left-0 right-0 flex flex-col gap-4 border-t bg-card px-6 py-5 text-sm font-semibold shadow-md md:hidden"><a href="#destinations" onClick={() => setMenu(false)}>Destinations</a><a href="#stays" onClick={() => setMenu(false)}>Hotels</a><a href="#offers" onClick={() => setMenu(false)}>Offers</a><button className="text-left" onClick={() => { setMenu(false); setStatus(''); setModal('contact'); }}>Contact</button></nav>}
    </header>

    <section id="top" className="relative mx-auto max-w-[1440px] px-3 md:px-6">
      <div className="relative min-h-[500px] overflow-hidden rounded-2xl md:min-h-[510px]">
        <Image src="/assets/generated/hero-coast.webp" alt="Sunlit Mediterranean coastline with white villas above the sea" fill priority sizes="100vw" className="object-cover object-center"/>
        <div className="absolute inset-0 bg-foreground/25" />
        <div className="relative mx-auto flex min-h-[500px] max-w-[1240px] flex-col justify-center px-6 pb-20 pt-12 text-primary-foreground md:min-h-[510px] md:px-8 md:pb-24">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase"><span className="h-px w-8 bg-primary-foreground"/> Discover your next escape</div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] md:text-[68px]">The world is yours<br/>to explore.</h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-primary-foreground/90 md:text-base">Beautiful places, unforgettable stays, and moments that stay with you long after you return.</p>
          <a href="#destinations" className="mt-8 flex w-fit items-center gap-3 rounded-lg bg-card px-5 py-3.5 text-xs font-bold text-foreground">Explore destinations <ArrowRight size={15}/></a>
        </div>
        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-xs font-medium text-primary-foreground md:flex"><MapPin size={17}/> The Mediterranean coast</div>
      </div>
    </section>

    <div className="relative z-10 mx-auto -mt-14 max-w-[1170px] px-5 md:-mt-12">
      <form onSubmit={search} className="rounded-xl border bg-card p-5 shadow-lg md:p-6">
        <div className="mb-4 flex items-center justify-between"><div><span className="text-sm font-bold">Find your next stay</span><span className="ml-3 hidden text-xs text-muted-foreground sm:inline">Your next adventure starts here</span></div><span className="flex items-center gap-1 text-xs font-semibold text-primary"><Sparkles size={14}/> Let’s get away</span></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_.8fr_auto]">
          <label className="search-field"><MapPin size={18}/><span className="min-w-0 flex-1"><span className="search-label">Destination</span><input value={location} onChange={e => setLocation(e.target.value)} placeholder="Where are you going?" className="search-input"/></span></label>
          <label className="search-field"><CalendarDays size={18}/><span className="min-w-0 flex-1"><span className="search-label">Check in</span><input type="date" min={today()} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(''); }} className="search-input" aria-label="Check in"/></span></label>
          <label className="search-field"><CalendarDays size={18}/><span className="min-w-0 flex-1"><span className="search-label">Check out</span><input type="date" min={checkIn ? nextDay(checkIn) : today()} value={checkOut} onChange={e => setCheckOut(e.target.value)} className="search-input" aria-label="Check out"/></span></label>
          <label className="search-field"><Users size={18}/><span className="min-w-0 flex-1"><span className="search-label">Guests</span><select value={guests} onChange={e => setGuests(e.target.value)} className="search-input" aria-label="Number of guests">{[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></span></label>
          <button className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-primary px-7 text-sm font-semibold text-primary-foreground hover:opacity-90"><Search size={18}/> Search</button>
        </div>
      </form>
    </div>

    <section id="destinations" className="mx-auto max-w-[1170px] px-5 pb-16 pt-20 md:pb-20 md:pt-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">A little inspiration</p><h2 className="section-title">Popular destinations</h2><p className="section-copy">The places everyone is dreaming about. Where will you go next?</p></div><a href="#stays" className="link-arrow">Explore all destinations <ArrowRight size={16}/></a></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">{hotels.map(hotel => <button key={hotel.id} onClick={() => chooseDestination(hotel.category)} className="group text-left"><div className="relative aspect-[1.13] overflow-hidden rounded-xl"><Image src={hotel.image} alt={hotel.place} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-foreground/20"/><div className="absolute bottom-4 left-4 text-primary-foreground"><div className="text-lg font-semibold tracking-tight md:text-xl">{hotel.id === 'amalfi' ? 'Amalfi Coast' : hotel.id === 'santorini' ? 'Santorini' : hotel.id === 'bali' ? 'Bali' : 'Maldives'}</div><div className="mt-1 text-xs text-primary-foreground/90">{hotel.stays}</div></div><span className="absolute bottom-4 right-4 rounded-full border border-primary-foreground/60 p-1.5 text-primary-foreground"><ArrowRight size={14}/></span></div></button>)}</div>
    </section>

    <section id="stays" className="mx-auto max-w-[1170px] px-5 pb-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Stay somewhere special</p><h2 className="section-title">Featured stays</h2><p className="section-copy">Handpicked places for a getaway worth remembering.</p></div><button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold hover:bg-muted"><SlidersHorizontal size={15}/> Filters <ChevronDown size={14}/></button></div>
      {showFilters && <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border bg-card p-4"><label><span className={labelClass}>Maximum price per night</span><select value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className={inputClass}><option value="">Any price</option><option value="200">Up to $200</option><option value="300">Up to $300</option><option value="400">Up to $400</option></select></label><label><span className={labelClass}>Minimum rating</span><select value={minRating} onChange={e => setMinRating(e.target.value)} className={inputClass}><option value="">Any rating</option><option value="4.8">4.8 and up</option><option value="4.9">4.9 and up</option></select></label><button className="pb-3 text-xs font-semibold text-primary" onClick={() => { setMaxPrice(''); setMinRating(''); setLocation(''); setQuery(''); }}>Clear all</button></div>}
      {query && <p className="mb-5 text-sm text-muted-foreground">Showing stays for <strong className="text-foreground">{query}</strong> <button className="ml-2 text-primary underline" onClick={() => { setLocation(''); setQuery(''); }}>Clear search</button></p>}
      {results.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{results.map(hotel => <article key={hotel.id} className="overflow-hidden rounded-xl border bg-card"><div className="relative aspect-[1.13]"><Image src={hotel.image} alt={`${hotel.name} in ${hotel.place}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover"/><span className="absolute left-3 top-3 rounded-md bg-card px-2.5 py-1.5 text-[10px] font-bold">{hotel.tag}</span><button aria-label={saved.includes(hotel.id) ? `Remove ${hotel.name} from favorites` : `Save ${hotel.name} to favorites`} onClick={() => setSaved(saved.includes(hotel.id) ? saved.filter(id => id !== hotel.id) : [...saved, hotel.id])} className="absolute right-3 top-3 rounded-full bg-card p-2 text-foreground"><Heart size={16} fill={saved.includes(hotel.id) ? 'currentColor' : 'none'}/></button></div><div className="p-4"><p className="flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin size={12}/> {hotel.place}</p><h3 className="mt-2 text-[15px] font-bold tracking-tight">{hotel.name}</h3><p className="mt-2 min-h-10 text-xs leading-5 text-muted-foreground">{hotel.description}</p><div className="mt-3 flex items-center gap-1 text-xs"><Star size={13} className="fill-warning text-warning"/><strong>{hotel.rating}</strong><span className="text-muted-foreground">({hotel.reviews})</span></div><div className="mt-4 flex items-end justify-between border-t pt-4"><div><span className="text-lg font-bold">${hotel.price}</span><span className="text-[11px] text-muted-foreground"> / night</span></div><button onClick={() => openBooking(hotel)} className="text-xs font-bold text-primary">View details <ArrowRight className="ml-0.5 inline" size={13}/></button></div></div></article>)}</div> : <div className="rounded-xl border p-10 text-center"><p className="font-semibold">No stays found just yet.</p><p className="mt-2 text-sm text-muted-foreground">Try another destination or adjust your filters.</p><button className="mt-4 text-sm font-semibold text-primary" onClick={() => { setLocation(''); setQuery(''); setMaxPrice(''); setMinRating(''); }}>Show all stays</button></div>}
    </section>

    <section id="offers" className="mx-auto max-w-[1170px] px-5 pb-20"><div className="grid overflow-hidden rounded-2xl bg-secondary md:grid-cols-2"><div className="flex flex-col justify-center p-8 md:p-12"><p className="eyebrow">Special travel offers</p><h2 className="mt-2 max-w-md text-3xl font-semibold leading-tight tracking-tight md:text-4xl">An island escape from $399 a night.</h2><p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">Wake up to crystal-clear water and slow days in the Maldives. Your next great escape is waiting.</p><button onClick={() => openBooking(hotels[3])} className="mt-6 flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground">Explore this stay <ArrowRight size={15}/></button></div><div className="relative min-h-64"><Image src="/assets/generated/maldives-stay.webp" alt="Overwater villas in the Maldives" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover"/></div></div></section>

    <section className="mx-auto max-w-[1170px] px-5 pb-20"><div className="mb-8 text-center"><p className="eyebrow">Travel with confidence</p><h2 className="section-title">A better way to get away</h2><p className="section-copy">More memories, less planning. That’s the Travelista way.</p></div><div className="grid gap-8 text-center md:grid-cols-3">{[{icon: <Compass/>, title: 'Discover somewhere new', text: 'Find inspiring places and stays picked with care.'},{icon: <ShieldCheck/>, title: 'Travel with confidence', text: 'Send your request with the details that matter to you.'},{icon: <Heart/>, title: 'Make it memorable', text: 'The best trips begin with a place you love.'}].map(item => <div key={item.title} className="px-5"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">{item.icon}</span><h3 className="mt-4 text-sm font-bold">{item.title}</h3><p className="mt-2 text-xs leading-6 text-muted-foreground">{item.text}</p></div>)}</div></section>

    <section className="bg-accent"><div className="mx-auto flex max-w-[1170px] flex-col items-start justify-between gap-6 px-5 py-10 md:flex-row md:items-center"><div><p className="eyebrow">A little travel inspiration</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Good things come to those who travel.</h2><p className="mt-2 text-sm text-muted-foreground">Get travel inspiration and updates delivered to your inbox.</p></div><form onSubmit={e => submitInquiry(e, 'newsletter')} className="w-full max-w-md"><div className="flex gap-2 rounded-lg bg-card p-1.5"><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" name="email" required placeholder="Your email address" className="min-w-0 flex-1 px-3 text-sm outline-none"/><button disabled={busy} className="rounded-md bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground">Subscribe <ArrowRight className="ml-1 inline" size={14}/></button></div>{newsletterStatus && <p role="status" className="mt-2 text-xs">{newsletterStatus}</p>}</form></div></section>
    <footer className="bg-card"><div className="mx-auto flex max-w-[1170px] flex-col justify-between gap-8 px-5 py-12 md:flex-row"><div><a href="#top" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-primary"><Compass size={25}/> TRAVELISTA.</a><p className="mt-3 max-w-xs text-xs leading-6 text-muted-foreground">For the places you’ll go and the memories you’ll make along the way.</p></div><div className="flex gap-16 text-xs"><div className="flex flex-col gap-3"><strong>Explore</strong><a href="#destinations">Destinations</a><a href="#stays">Featured stays</a><a href="#offers">Travel inspiration</a></div><div className="flex flex-col gap-3"><strong>Get in touch</strong><button className="text-left" onClick={() => { setStatus(''); setModal('contact'); }}>Contact us</button><a href="#top">Back to top <ArrowDown className="inline rotate-180" size={12}/></a></div></div></div><div className="mx-auto max-w-[1170px] border-t px-5 py-5 text-xs text-muted-foreground">© {new Date().getFullYear()} Travelista. Made for the journey.</div></footer>

    {modal && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-foreground/60 p-4" onClick={() => setModal(null)}><div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="my-auto w-full max-w-lg rounded-2xl bg-card p-6 shadow-lg md:p-8" onClick={e => e.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="eyebrow">{modal === 'booking' ? 'Your next getaway' : 'We’d love to hear from you'}</p><h2 id="modal-title" className="mt-1 text-2xl font-semibold tracking-tight">{modal === 'booking' ? selected.name : 'Contact us'}</h2><p className="mt-2 text-sm text-muted-foreground">{modal === 'booking' ? selected.place : 'Have a question? Send us a message.'}</p></div><button aria-label="Close" onClick={() => setModal(null)} className="rounded-full p-1 hover:bg-muted"><X size={20}/></button></div>
      {modal === 'booking' && <div className="mt-5 flex gap-4 rounded-xl bg-muted p-3"><div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg"><Image src={selected.image} alt="" fill sizes="96px" className="object-cover"/></div><div><p className="text-sm font-semibold">Your booking summary</p><p className="mt-1 text-xs text-muted-foreground">${selected.price} per night · {guests} {guests === '1' ? 'guest' : 'guests'}</p><p className="mt-1 text-xs text-muted-foreground">{nights > 0 ? `${nights} ${nights === 1 ? 'night' : 'nights'} · estimated $${nights * selected.price}` : 'Choose your dates to see an estimate'}</p></div></div>}
      <form onSubmit={e => submitInquiry(e, modal)} className="mt-5 space-y-4">{modal === 'booking' && <div className="grid grid-cols-2 gap-3"><label><span className={labelClass}>Check in</span><input required type="date" min={today()} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(''); }} className={inputClass}/></label><label><span className={labelClass}>Check out</span><input required type="date" min={checkIn ? nextDay(checkIn) : today()} value={checkOut} onChange={e => setCheckOut(e.target.value)} className={inputClass}/></label><label className="col-span-2"><span className={labelClass}>Guests</span><select value={guests} onChange={e => setGuests(e.target.value)} className={inputClass}>{[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></label></div>}
      <div className="grid gap-3 sm:grid-cols-2"><label><span className={labelClass}>Your name</span><input name="name" required maxLength={100} className={inputClass} placeholder="Your name"/></label><label><span className={labelClass}>Email address</span><input name="email" type="email" required maxLength={254} className={inputClass} placeholder="Email address"/></label></div>{modal === 'contact' && <label className="block"><span className={labelClass}>Message</span><textarea name="message" required maxLength={2000} rows={4} className={inputClass} placeholder="How can we help?"/></label>}{status && <p role="status" className="flex items-start gap-2 text-sm text-primary"><Check size={17} className="shrink-0"/>{status}</p>}<button disabled={busy} value="request" className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">{busy ? 'Sending…' : modal === 'booking' ? 'Send booking request' : 'Send message'} <ArrowRight className="ml-1 inline" size={15}/></button>{modal === 'booking' && <><button disabled={busy} value="checkout" className="w-full rounded-lg border border-primary px-5 py-3 text-sm font-semibold text-primary disabled:opacity-60">Try Stripe test checkout</button><p className="text-center text-xs leading-5 text-muted-foreground">Test checkout uses sample listings and test payments only. It does not submit a booking request or reserve a hotel. Maximum stay: 30 nights.</p></>}</form></div></div>}
  </div>;
}
