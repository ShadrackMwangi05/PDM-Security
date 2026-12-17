import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import cctvImage from './assets/cctv.webp'
import guardImage from './assets/guard.webp'
import k9Image from './assets/k9.webp'
import vipImage from './assets/vip.webp'
import Globe, { KenyaMap } from './Globe'

const services = [
  { id:'guard-services', name:'Guard Services', short:'Guard Services', image:'guard' as const, icon:'shield', alt:'Uniformed security guard outside a modern building', summary:'A professional on-site presence to help protect your people, premises and operations.', headline:'A trusted presence. A safer place.', cta:'Enquire About Guarding', features:[['Manned guarding','A visible, professional security presence adapted to your site and its daily routines.'],['Commercial security','Security for offices, retail spaces and commercial premises.'],['Residential guarding','Dedicated guarding for homes, estates and residential communities.'],['Access control','Manage visitor and contractor access around your property’s needs.'],['Event security','Support for guest entry, site access and venue coordination.'],['Patrol services','Scheduled checks and a visible presence across agreed areas.']] },
  { id:'cctv-installation', name:'CCTV Camera Installation', short:'CCTV Installation', image:'cctv' as const, icon:'camera', alt:'CCTV camera mounted on a concrete exterior wall', summary:'See what matters with surveillance designed around your site and how you use it.', headline:'See more. Stay informed.', cta:'Request a CCTV Consultation', features:[['CCTV camera installation','Camera placement and installation tailored to your property.'],['IP camera systems','Network-connected options that suit your existing infrastructure.'],['Remote surveillance','View authorised feeds remotely where the system supports it.'],['Security monitoring','Define how footage and alerts fit into your site security processes.'],['Maintenance & upgrades','Plan servicing and evaluate upgrades to your existing system.'],['Security consultation','Review your priorities before deciding on a system.']] },
  { id:'k9-services', name:'K-9 Security Services', short:'K-9 Services', image:'k9' as const, icon:'paw', alt:'Alert Belgian Malinois working with a uniformed handler', summary:'Trained security dogs and professional handlers for an additional layer of protection.', headline:'A stronger team on the ground.', cta:'Enquire About K-9 Services', features:[['K-9 patrols','Handler-led patrols adapted to the needs of the site.'],['Trained security dogs','Specialist canine support matched to the environment.'],['Detection services','Ask about availability and suitability for your requirements.'],['Handler-supported operations','Each assignment is planned around the dog, handler and site team.'],['Commercial & event security','Discuss how canine support can complement your wider security plan.']] },
  { id:'vip-protection', name:'VIP Protection', short:'VIP Protection', image:'vip' as const, icon:'person', alt:'Executive protection professionals beside a black vehicle', summary:'Discreet, considered security for executives, individuals and high-profile occasions.', headline:'Confidence without compromise.', cta:'Discuss Executive Protection', features:[['Executive protection','Discreet security support tailored to your schedule and setting.'],['Personal security','Planning that respects personal privacy and daily commitments.'],['Secure transportation','Coordinate security requirements for planned journeys.'],['Event protection','Support aligned with the venue, organiser and guest requirements.'],['Security planning & risk assessment','Review the environment and plan around identified concerns.']] },
]
type Service = typeof services[number]
const photos = {
  guard: guardImage,
  cctv: cctvImage,
  k9: k9Image,
  vip: vipImage,
}
const values = [
  ['shield','Professional Standards','A disciplined approach to every assignment, from first conversation to daily operations.'],
  ['clock','Reliable Service','Clear communication and dependable support shaped around your needs.'],
  ['person','Trained Personnel','People prepared for their responsibilities and the environments they serve.'],
  ['target','Tailored Solutions','Security built around your people, your property and your priorities.'],
]
const about = '/about'
const contact = '/contact'
const linkFor = (s: Service) => `/services/${s.id}`
const enquiryFor = (s?: Service) => s ? `/contact?service=${s.id}#enquiry` : '/contact#enquiry'
const paths: Record<string, ReactNode> = {
  shield:<><path d="M12 22s7-3.8 7-10V5l-7-3-7 3v7c0 6.2 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/></>,
  arrow:<><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  diagonal:<path d="M6 18 18 6M7 6h11v11"/>,
  down:<path d="m6 9 6 6 6-6"/>,
  pin:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  camera:<><path d="M3 5h17v8H3zM16 13v4l4 3m-8-7v5h-5"/><path d="M7 9h5"/></>,
  paw:<><ellipse cx="5" cy="10" rx="2" ry="3"/><ellipse cx="10" cy="6" rx="2" ry="3"/><ellipse cx="15" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="3"/><path d="M5 18c0-2 4-7 7-7s7 5 7 7c0 4-5 1-7 1s-7 3-7-1Z"/></>,
  person:<><circle cx="12" cy="7" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></>,
  mail:<><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/></>,
  phone:<path d="M7 3H4c-2 0-1 6 2 10s7 7 11 8c2 0 4-2 4-4l-5-3-2 2c-3-1-5-3-6-6l2-2-3-5Z"/>,
  menu:<path d="M3 6h18M3 12h18M3 18h18"/>, close:<path d="m5 5 14 14M19 5 5 19"/>,
}
function Icon({name, className='size-5'}:{name:string,className?:string}) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
const wrap='mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-14'
function Label({ children, dark=false }: { children: ReactNode, dark?: boolean }) {
  return <div className={`flex items-center gap-3 text-sm font-extrabold tracking-[.17em] uppercase ${dark ? 'text-[#62e8a4]' : 'text-[#08753b]'}`}><span className="h-px w-7 bg-current"/>{children}</div>
}
function Button({ href, children, tone='orange', icon='arrow' }: {href:string,children:ReactNode,tone?:'orange'|'outline'|'green'|'light',icon?:string}) {
  const colors={orange:'bg-orange text-[#171d24] hover:bg-[#ffb849]',outline:'border border-white/35 text-white hover:bg-white/10',green:'bg-[#08763a] text-white hover:bg-[#096332]',light:'border border-navy/25 text-navy hover:bg-navy/5'}
  return <a href={href} className={`group inline-flex min-h-12 items-center justify-center gap-3 px-5 py-3 text-center text-sm font-extrabold transition sm:px-6 ${colors[tone]}`}>{children}<Icon name={icon} className="size-[18px] transition-transform group-hover:translate-x-0.5"/></a>
}
function Brand() {
  return <a href="/" aria-label="PDM Security home" className="inline-flex min-h-11 items-center gap-2.5 text-white">
    <svg viewBox="0 0 42 46" className="w-[39px]" aria-hidden="true"><path d="M21 2 39 9v13c0 10-7 16-18 22C10 38 3 32 3 22V9Z" fill="#103c30" stroke="#65e49f" strokeWidth="1.7"/><path d="m12 24 6 6 12-15M12 16l3-3h9" fill="none" stroke="#76f0aa" strokeWidth="2.4"/></svg>
    <span className="leading-none"><span className="block text-[27px] font-black tracking-[-.06em]">PDM<span className="text-[#65e49f]">.</span></span><span className="block text-xs font-bold tracking-[.20em] text-[#d1dedf]">SECURITY</span></span>
  </a>
}
function Header({page}:{page:string}) {
  const [menu,setMenu]=useState(false)
  const [dropdown,setDropdown]=useState(false)
  const serviceControl=useRef<HTMLButtonElement>(null)
  const menuControl=useRef<HTMLButtonElement>(null)
  const nav=useRef<HTMLElement>(null)
  useEffect(()=>{
    const close=(e:PointerEvent)=>{if (!nav.current?.contains(e.target as Node)) {setDropdown(false);setMenu(false)}}
    document.addEventListener('pointerdown',close)
    return ()=>document.removeEventListener('pointerdown',close)
  },[])
  const navLink=(url:string,label:string)=> <a href={url} aria-current={page===url?'page':undefined} className={`relative flex min-h-11 items-center px-2 text-sm font-bold hover:text-[#64e7a2] ${page===url?'text-[#66e8a5] after:absolute after:inset-x-2 after:bottom-0 after:h-px after:bg-[#66e8a5]':'text-[#e1e8eb]'}`}>{label}</a>
  return <header className="sticky top-0 z-40 bg-[#091622] text-white">
    <div className="hidden border-b border-white/10 bg-[#07111b] sm:block"><div className={`${wrap} flex min-h-[37px] items-center justify-between gap-3 text-xs font-bold tracking-[.14em] uppercase text-[#b9cbd2]`}><span className="flex items-center gap-2"><Icon name="pin" className="size-4 text-[#65e49f]"/> Kenyan security solutions</span><a href={`${about}#headquarters`} className="inline-flex min-h-11 items-center gap-2 hover:text-white">Headquarters &amp; Contact <Icon name="diagonal" className="size-3.5 text-[#65e49f]"/></a></div></div>
    <nav ref={nav} aria-label="Main navigation" className={`${wrap} relative flex min-h-[73px] items-center justify-between gap-5 border-white/10`} onKeyDown={e=>{if(e.key==='Escape'){if(dropdown){setDropdown(false);serviceControl.current?.focus()}else if(menu){setMenu(false);menuControl.current?.focus()}}}}>
      <Brand/>
      <button ref={menuControl} type="button" className="grid size-11 cursor-pointer place-items-center border border-white/25 md:hidden" aria-controls="site-links" aria-expanded={menu} aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>{setMenu(v=>!v);setDropdown(false)}}><Icon name={menu?'close':'menu'}/></button>
      <div id="site-links" className={`${menu?'flex':'hidden'} absolute top-full inset-x-0 max-h-[75vh] flex-col gap-1 overflow-y-auto border-t border-white/10 bg-[#091622] p-6 md:static md:flex md:max-h-none md:flex-row md:items-center md:gap-4 md:overflow-visible md:border-0 md:p-0 lg:gap-7`}>
        {navLink('/','Home')}{navLink(about,'About Us')}
        <div className="relative"><button ref={serviceControl} type="button" aria-expanded={dropdown} aria-controls="service-links" onClick={()=>setDropdown(v=>!v)} className={`flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm font-bold hover:text-[#64e7a2] ${page.startsWith('/services/')?'text-[#66e8a5]':'text-[#e1e8eb]'}`}>Services <Icon name="down" className={`size-4 transition-transform ${dropdown?'rotate-180':''}`}/></button>
          <div id="service-links" hidden={!dropdown} className="z-10 border border-white/15 bg-[#101d32] p-2 shadow-xl md:absolute md:top-full md:left-0 md:min-w-56">
            {services.map(s=><a key={s.id} href={linkFor(s)} aria-current={page===linkFor(s)?'page':undefined} className="flex min-h-11 items-center gap-3 px-3 text-sm font-bold hover:bg-white/10 hover:text-[#70eea9]"><Icon name={s.icon}/>{s.short}</a>)}
          </div>
        </div>
        {navLink(contact,'Contact Us')}
        <div className="mt-2 md:mt-0 md:hidden"><Button href={enquiryFor()}>REQUEST A QUOTE</Button></div>
      </div>
      <div className="hidden md:block"><Button href={enquiryFor()} icon="diagonal">REQUEST A QUOTE</Button></div>
    </nav>
  </header>
}

function Photo({image,alt,className=''}:{image:keyof typeof photos,alt:string,className?:string}) {
  const [failed,setFailed]=useState(false)
  return <div className={`relative isolate overflow-hidden bg-[#132c2a] ${className}`}>
    {failed ? <div role="img" aria-label={alt} className="grid h-full min-h-32 place-items-center p-4 text-center text-[#def9e8]"><span><Icon name="shield" className="mx-auto mb-2 size-9"/>Photo unavailable</span></div> : <img src={photos[image]} alt={alt} onError={()=>setFailed(true)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"/>}
  </div>
}
function Card({s,i}:{s:Service,i:number}) {
  return <article className="group flex flex-col border border-[#dfe6df] bg-white transition hover:-translate-y-1 hover:shadow-xl motion-reduce:hover:translate-y-0">
    <Photo image={s.image} alt={s.alt} className="aspect-[1.38]"/>
    <div className="flex flex-1 flex-col p-5 lg:p-6"><div className="mb-4 flex items-center justify-between text-[#08763a]"><Icon name={s.icon} className="size-6"/><span className="font-mono text-sm">0{i+1}</span></div><h3 className="text-xl font-extrabold leading-tight">{s.name}</h3><p className="mt-3 mb-3 text-sm leading-6 text-[#495762]">{s.summary}</p><a href={linkFor(s)} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-extrabold text-[#08733a] hover:underline" aria-label={`Learn more about ${s.name}`}>LEARN MORE <Icon name="arrow" className="size-4"/></a></div>
  </article>
}
function QuoteBanner() {
  return <section className="bg-[#086536] text-white"><div className={`${wrap} flex flex-col items-start justify-between gap-7 py-12 sm:py-16 md:flex-row md:items-center`}><div><Label dark>Let’s talk security</Label><h2 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-[-.04em] sm:text-5xl">Your Security Deserves Professional Attention.</h2></div><div className="shrink-0"><Button href={enquiryFor()} icon="diagonal">REQUEST A QUOTE</Button></div></div></section>
}
function Home() {
  return <>
    <section className="relative isolate overflow-hidden bg-[#091622] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_52%,#133832_0%,#0a1925_45%,#091622_79%)]"/>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,#90f4cf_0.7px,transparent_1px)] bg-[length:41px_41px] opacity-[.13] [mask-image:linear-gradient(90deg,transparent_27%,black)]"/>
      <div className={`${wrap} relative grid items-center gap-0 pt-14 pb-4 sm:pt-17 md:min-h-[590px] md:grid-cols-[.95fr_1.05fr] md:py-7 lg:min-h-[628px]`}>
        <div className="relative z-10 md:pr-0">
          <div className="inline-flex items-center gap-2.5 border border-[#61eaa3]/28 bg-[#102823] px-3 py-2 text-xs font-extrabold tracking-[.16em] text-[#8af2b6] uppercase"><span className="size-1.5 rounded-full bg-[#69efa4] shadow-[0_0_9px_#40f598]"/> Security solutions across Kenya</div>
          <h1 className="mt-6 text-[clamp(2.05rem,4.65vw,4.3rem)] leading-[1.04] font-extrabold tracking-[-.062em] uppercase">Protecting What Matters.<br/><span className="text-[#66e7a0]">Securing Your Future.</span></h1>
          <p className="mt-6 max-w-[435px] text-base leading-7 text-[#c3d1d8] sm:text-lg">Comprehensive security solutions designed to protect people, property and businesses across Kenya.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button href="#services">Explore Our Services</Button><Button href={contact} tone="outline" icon="diagonal">Contact Us</Button></div>
        </div>
        <div className="relative md:-mr-5 lg:-mr-2"><Globe/></div>
      </div>
    </section>
    <section aria-label="Our approach" className="border-y border-[#285049] bg-[#102422] text-white">
      <div className={`${wrap} grid gap-0 py-2 sm:grid-cols-3 sm:py-0`}>{[['shield','Integrated Protection','People, property & business'],['pin','Kenya-Focused','Solutions shaped around local needs'],['target','Built Around You','Security tailored to your priorities']].map(([icon,title,text],i)=><div key={title} className={`flex items-center gap-4 py-4 sm:py-5 ${i ? 'border-t border-[#31504a] sm:border-t-0 sm:border-l sm:pl-5 lg:pl-9':''}`}><div className="grid size-10 shrink-0 place-items-center border border-[#4b826e] bg-[#16322c] text-[#75e9ac]"><Icon name={icon}/></div><div><h2 className="text-sm font-extrabold">{title}</h2><p className="mt-0.5 text-sm text-[#bdcfcc]">{text}</p></div></div>)}</div>
    </section>
    <section className={`${wrap} grid gap-8 py-16 sm:py-21 md:grid-cols-2 md:gap-14`}>
      <div><Label>Who we are</Label><h2 className="mt-4 text-3xl font-extrabold tracking-[-.045em] sm:text-[43px] sm:leading-tight">Professional security.<br/>Personal commitment.</h2></div>
      <div className="self-end"><p className="text-base leading-7 text-[#495762]">PDM Security brings together on-site guarding, electronic surveillance, K-9 security and executive protection. We start by understanding what you need to protect, then work with you to define an approach that fits.</p><a href={about} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-[#08753b] hover:underline">GET TO KNOW US <Icon name="arrow" className="size-4"/></a></div>
    </section>
    <section id="services" className="scroll-mt-32 bg-[#f5f7f5]"><div className={`${wrap} py-16 sm:py-20`}><Label>What we do</Label><h2 className="mt-4 mb-9 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">Our security services</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{services.map((s,i)=><Card key={s.id} s={s} i={i}/>)}</div></div></section>
    <section className={`${wrap} py-16 sm:py-22`}><Label>The PDM approach</Label><h2 className="mt-4 mb-9 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">Why choose PDM Security?</h2><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{values.map(([icon,title,text])=><div key={title} className="border-t border-[#bad3c4] pt-5"><Icon name={icon} className="size-8 text-[#08753b]"/><h3 className="mt-4 text-lg font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#495762]">{text}</p></div>)}</div></section>
    <section className="overflow-hidden bg-[#0a1b25] text-white"><div className={`${wrap} grid items-center gap-8 py-13 md:grid-cols-2`}><div><Label dark>Security coverage</Label><h2 className="mt-4 text-3xl font-extrabold tracking-[-.04em] sm:text-5xl">Designed for Kenya.</h2><p className="mt-4 max-w-md leading-7 text-[#c3d1d8]">Tell us where you need support and we’ll discuss the options and availability for your location.</p><a href={contact} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#81edaf] hover:underline">DISCUSS YOUR LOCATION <Icon name="arrow" className="size-4"/></a></div><figure className="bg-[radial-gradient(ellipse,#143b2f_0%,transparent_72%)]"><div className="mx-auto h-72 w-64 max-w-full"><KenyaMap motion/></div><figcaption className="mt-2 text-center text-sm text-[#bfd1d5]">Illustrative markers. Not confirmed operating locations.</figcaption></figure></div></section>
    <section className={`${wrap} py-16 sm:py-20`}><Label>Client perspectives</Label><h2 className="mt-4 text-3xl font-extrabold tracking-[-.04em] sm:text-5xl">Testimonials</h2><div className="mt-7 grid gap-4 sm:grid-cols-2">{['Commercial client','Residential client'].map(role=><div key={role} className="border-l-2 border-green bg-[#f5f7f5] p-6"><div className="text-4xl font-extrabold text-green" aria-hidden="true">“</div><p className="text-[#495762]">[Add an approved client testimonial here.]</p><p className="mt-4 text-sm font-bold">{role} · Placeholder</p></div>)}</div></section>
    <QuoteBanner/>
  </>
}

function PageHero({label,title,body,image,alt,action,actionUrl}:{label:string,title:string,body:string,image?:keyof typeof photos,alt?:string,action?:string,actionUrl?:string}) {
  return <section className="bg-[#0b1928] text-white"><div className={`${wrap} grid items-center gap-8 py-12 lg:py-17 ${image?'md:grid-cols-[1fr_.95fr] lg:gap-14':''}`}>
    <div><a href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#c1d4dc] hover:text-white">Home <span aria-hidden="true">/</span> {label}</a><Label dark>{label}</Label><h1 className="mt-4 max-w-4xl text-[clamp(2.6rem,5.3vw,4.9rem)] leading-[1.02] font-extrabold tracking-[-.058em]">{title}</h1><p className="mt-5 max-w-xl text-base leading-7 text-[#c3d1d8] sm:text-lg">{body}</p>{action&&actionUrl&&<div className="mt-6"><Button href={actionUrl}>{action}</Button></div>}</div>
    {image&&<div className="relative border border-[#62e8a4]/35 p-2"><Photo image={image} alt={alt||''} className="aspect-[1.42]"/><span aria-hidden="true" className="absolute -bottom-px -right-px h-10 w-10 border-r-2 border-b-2 border-[#69e9a0]"/></div>}
  </div></section>
}
const headquartersAddress = 'Nyayo House, Nairobi'
const mapsDestination = encodeURIComponent(`${headquartersAddress}, Kenya`)
const phoneNumber = '0705481666'
const internationalNumber = '254705481666'
const contactEmail = 'shimanomwas05@gmail.com'
const contactLink = 'inline-flex min-h-11 items-center [overflow-wrap:anywhere] hover:underline'
const details: [string, string, ReactNode][] = [
  ['pin', 'Headquarters', headquartersAddress],
  ['phone', 'Telephone', <a href={`tel:+${internationalNumber}`} className={contactLink}>{phoneNumber}</a>],
  ['mail', 'Email', <a href={`mailto:${contactEmail}`} className={contactLink}>{contactEmail}</a>],
  ['clock', 'Operating hours', <><span className="block">Monday–Friday: 7:00 am–5:00 pm</span><span className="block">Saturday: 8:30 am–1:00 pm</span></>],
]
function Headquarters() {
  return <section id="headquarters" className="scroll-mt-32 bg-[#f5f7f5]"><div className={`${wrap} grid items-center gap-8 py-16 md:grid-cols-2 lg:gap-14`}><div><Label>Find us</Label><h2 className="mt-3 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">Headquarters and contact</h2><dl className="my-6 grid gap-4 sm:grid-cols-2">{details.map(([icon,title,value])=><div key={title} className="flex gap-3"><Icon name={icon} className="mt-0.5 size-5 text-[#08753b]"/><div className="min-w-0"><dt className="text-sm font-extrabold">{title}</dt><dd className="mt-1 text-sm text-[#495762]">{value}</dd></div></div>)}</dl><Button href={`https://www.google.com/maps/dir/?api=1&destination=${mapsDestination}`} tone="green" icon="diagonal">GET DIRECTIONS</Button></div><figure className="border border-[#cbd9d1] bg-white p-2"><iframe title={`Google Maps: ${headquartersAddress}`} className="h-66 w-full bg-[#dfece6]" src={`https://maps.google.com/maps?q=${mapsDestination}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><figcaption className="p-2 text-sm text-[#495762]">{headquartersAddress}</figcaption></figure></div></section>
}
function About() {
  return <><PageHero label="About Us" title="Security with a clear purpose." body="PDM Security provides practical protection for people, property and businesses across Kenya." image="guard" alt={services[0].alt}/><section className={`${wrap} grid gap-8 py-16 md:grid-cols-2`}><div><Label>Our background</Label><h2 className="mt-4 text-3xl font-extrabold tracking-tight">Get to know PDM Security</h2></div><div className="space-y-4 leading-7 text-[#495762]"><p>We work with clients to understand the risks they face, the places they need to protect and the kind of support that makes sense for them.</p><p className="border-l-2 border-green pl-4">[Add approved company history, founding details and milestones.]</p></div></section><section className="border-t border-[#dbe7df] bg-[#f5f7f5]"><div className={`${wrap} grid gap-5 py-12 md:grid-cols-3`}>{[['Mission','Provide dependable, professional security tailored to the people and places we protect.'],['Vision','Become a trusted security partner for organisations and communities across Kenya.'],['Core values','Professionalism, reliability, integrity and respect for the people we serve.']].map(([t,d])=><article key={t} className="border border-[#dae5dc] bg-white p-6"><h3 className="text-xl font-extrabold">{t}</h3><p className="mt-3 leading-7 text-[#495762]">{d}</p></article>)}</div></section><Headquarters/><QuoteBanner/></>
}
function ServicePage({s}:{s:Service}) {
  return <><PageHero label={s.name} title={s.headline} body={s.summary} image={s.image} alt={s.alt} action={s.cta} actionUrl={enquiryFor(s)}/>
    <section className={s.image==='vip'?'bg-[#101d32] text-white':'bg-white'}><div className={`${wrap} py-16`}><Label dark={s.image==='vip'}>What we offer</Label><h2 className="mt-4 mb-9 text-3xl font-extrabold tracking-tight sm:text-5xl">{s.name}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{s.features.map(([title,desc],i)=><article key={title} className={`border p-6 ${s.image==='vip'?'border-white/20 bg-white/5':'border-[#d8e4db] bg-[#f5f7f5]'}`}><div className={`flex items-center justify-between ${s.image==='vip'?'text-[#78ecae]':'text-[#08753b]'}`}><Icon name={s.icon} className="size-7"/><span className="font-mono text-sm">0{i+1}</span></div><h3 className="mt-5 text-xl font-extrabold">{title}</h3><p className={`mt-2 text-sm leading-6 ${s.image==='vip'?'text-[#c6d4de]':'text-[#495762]'}`}>{desc}</p></article>)}</div></div></section>
    {s.image==='cctv'&&<section className="bg-[#f5f7f5]"><div className={`${wrap} py-13`}><Label>System overview</Label><h2 className="mt-3 text-3xl font-extrabold">From camera to authorised view</h2><div className="mt-6 grid gap-3 sm:grid-cols-3">{[['camera','Camera capture'],['shield','Recording & storage'],['target','Authorised viewing']].map(([ico,text])=><div key={text} className="flex items-center gap-3 border border-[#ccdcd1] bg-white p-4 font-bold"><Icon name={ico} className="size-6 text-[#08753b]"/>{text}</div>)}</div></div></section>}
    <section className="bg-[#eaf3ec]"><div className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-12`}><div><Label>Service enquiry</Label><h2 className="mt-3 text-3xl font-extrabold tracking-tight">Let’s discuss your requirements.</h2><p className="mt-2 text-[#495762]">Tell us about your site, timeline and priorities so we can discuss a suitable approach.</p></div><Button href={enquiryFor(s)} tone="green">{s.cta}</Button></div></section>
  </>
}
function Contact() {
  const selected = new URLSearchParams(location.search).get('service') || ''
  const [status,setStatus]=useState('')
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('Your enquiry has not been sent. A form service must be configured before submissions can be delivered.')
  }
  const field='mt-2 min-h-12 w-full border border-[#aabcb1] bg-white px-3 py-2 font-normal text-navy'
  return <><PageHero label="Contact Us" title="Let’s talk about your security." body="Tell us what you need to protect and which services you’re considering."/>
    <section id="enquiry" className={`${wrap} grid scroll-mt-32 gap-9 py-14 md:grid-cols-[1fr_1.7fr]`}><aside><Label>Get in touch</Label><h2 className="mt-3 text-3xl font-extrabold tracking-tight">Contact information</h2><dl className="my-6 space-y-4">{details.map(([ico,title,value])=><div key={title} className="flex gap-3"><Icon name={ico} className="mt-0.5 size-5 text-green"/><div className="min-w-0"><dt className="text-sm font-bold">{title}</dt><dd className="text-sm leading-6 text-[#495762]">{value}</dd></div></div>)}</dl><Button href={`https://wa.me/${internationalNumber}`} tone="green" icon="diagonal">WhatsApp: {phoneNumber}</Button></aside>
    <form onSubmit={submit} onChange={()=>{if(status)setStatus('')}} className="border border-[#d8e4db] bg-[#f5f7f5] p-5 sm:p-8" aria-describedby="form-note"><h2 className="text-2xl font-extrabold">Send an enquiry</h2><p id="form-note" className="mt-2 mb-6 text-sm leading-6 text-[#495762]">This static form requires a configured form service to send messages. No details are stored or transmitted.</p><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">Full name <span aria-hidden="true">*</span><input name="name" autoComplete="name" required className={field}/></label><label className="text-sm font-bold">Email <span aria-hidden="true">*</span><input type="email" name="email" autoComplete="email" required className={field}/></label><label className="text-sm font-bold">Phone number<input type="tel" name="phone" autoComplete="tel" className={field}/></label><label className="text-sm font-bold">Service required <span aria-hidden="true">*</span><select required name="service" defaultValue={services.some(s=>s.id===selected)?selected:''} className={field}><option value="">Choose a service</option>{services.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}<option value="general">General enquiry</option></select></label><label className="text-sm font-bold sm:col-span-2">Message <span aria-hidden="true">*</span><textarea required name="message" rows={4} className={field}/></label></div><button type="submit" className="mt-4 inline-flex min-h-12 cursor-pointer items-center gap-3 bg-orange px-5 text-sm font-extrabold hover:bg-[#ffb849]">Send enquiry <Icon name="arrow" className="size-4"/></button><p role="status" className="mt-3 text-sm font-bold text-[#06552c]">{status}</p></form></section><Headquarters/></>
}
function Footer() {
  return <footer className="bg-[#091622] text-[#c6d4de]"><div className={`${wrap} grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_.75fr_1fr_1fr]`}><div><Brand/><p className="mt-4 max-w-xs text-sm leading-6">Professional security solutions for people, property and businesses across Kenya.</p><details className="mt-2 text-sm"><summary className="flex min-h-11 cursor-pointer items-center gap-2 font-bold text-[#8be9b4]">Social media <Icon name="down" className="size-4"/></summary><p>Official LinkedIn, Facebook and Instagram links to be added.</p></details></div><div><h2 className="text-sm font-extrabold text-white">Quick links</h2><div className="mt-2 flex flex-col">{[['/','Home'],[about,'About Us'],['/#services','Services'],[contact,'Contact Us']].map(([href,title])=><a key={href} href={href} className="flex min-h-11 items-center text-sm hover:text-white hover:underline">{title}</a>)}</div></div><div><h2 className="text-sm font-extrabold text-white">Our services</h2><div className="mt-2 flex flex-col">{services.map(s=><a key={s.id} href={linkFor(s)} className="flex min-h-11 items-center text-sm hover:text-white hover:underline">{s.short}</a>)}</div></div><div><h2 className="text-sm font-extrabold text-white">Contact</h2><div className="mt-4 space-y-3 text-sm">{details.slice(0,3).map(([icon,title,value])=><p key={title} className="flex gap-2"><Icon name={icon} className="size-4 text-[#77e9ab]"/>{value}</p>)}</div></div></div><div className="border-t border-white/15"><div className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-5 text-sm`}><span>© {new Date().getFullYear()} PDM Security. All rights reserved.</span><span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#65e49f]"/> Kenya</span></div></div></footer>
}
export default function App() {
  const page=location.pathname.replace(/\/+$/,'') || '/'
  const service=services.find(s=>linkFor(s)===page)
  useEffect(()=>{
    document.title=`${service?.name || (page===about?'About Us':page===contact?'Contact Us':'Professional Security in Kenya')} | PDM Security`
    if(location.hash) requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}))
  },[page,service])
  return <><a href="#main" className="sr-only z-50 bg-white p-3 text-navy focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a><Header page={page}/><main id="main" tabIndex={-1} className="motion-safe:animate-[appear_.35s_ease-out]">{service?<ServicePage s={service}/>:page===about?<About/>:page===contact?<Contact/>:<Home/>}</main><Footer/></>
}
