import { useEffect, useId, useRef, useState } from 'react'
import earthTexture from './assets/earth.svg'
import { countries, kenyaBorder, lakes, markers } from './kenyaGeography'

const edges = [[0,1],[0,3],[1,2],[1,4],[2,5],[3,4],[3,6],[4,5],[4,6],[5,7],[6,7],[7,8]]
const routes = edges.map(([a,b]) => {
  const [x,y] = markers[a], [u,v] = markers[b]
  return `M${x} ${y} Q${(x+u)/2+.56} ${(y+v)/2-.65} ${u} ${v}`
})
const stages = ['Earth orbit', 'East Africa', 'Kenya emergence', 'Kenya expansion', 'Security network']
const regionScale = 14.2
const finalScale = 48
const rad = Math.PI / 180
const tilt = .45 * rad
const centerLon = 37.85 * rad
const sceneCenter = 340
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const blend = (a: number, b: number, t: number) => a + (b - a) * t
function ease(t: number, a: number, b: number) {
  const v = clamp((t - a) / (b - a))
  return v * v * (3 - 2 * v)
}

function MapPaint({id}: {id: string}) {
  return <defs>
    <linearGradient id={`${id}-land`} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
      <stop stopColor="#15764f"/><stop offset=".56" stopColor="#0d4e38"/><stop offset="1" stopColor="#0d322f"/>
    </linearGradient>
    <pattern id={`${id}-dots`} patternUnits="userSpaceOnUse" width=".14" height=".14"><circle cx=".07" cy=".07" r=".018" fill="#7af6af" opacity=".6"/></pattern>
    <clipPath id={`${id}-clip`}><path d={kenyaBorder}/></clipPath>
  </defs>
}

function KenyaShape({id}: {id: string}) {
  return <>
    <path d={kenyaBorder} fill={`url(#${id}-land)`} stroke="#23be70" strokeWidth="9" strokeOpacity=".24" vectorEffect="non-scaling-stroke"/>
    <path d={kenyaBorder} fill={`url(#${id}-dots)`} stroke="#88ffb8" strokeWidth="1.55" vectorEffect="non-scaling-stroke"/>
    <g clipPath={`url(#${id}-clip)`} fill="none" stroke="#5be998" strokeWidth=".018" opacity=".37">
      {Array.from({length: 12}, (_,i) => <path key={i} d={`M-5 ${i-6}H5 M${i-6} -6V6`}/>)}
    </g>
  </>
}

function Network({id, motion, paused = false}: {id: string, motion: boolean, paused?: boolean}) {
  return <g clipPath={`url(#${id}-clip)`}>
    <g fill="none" stroke="#78ffc0" strokeWidth=".029" opacity=".8">
      {routes.map((d,i)=><path key={i} d={d}/>)}
    </g>
    {motion && routes.map((d,i)=><circle key={i} r=".042" fill="#e3ffed" className="motion-reduce:hidden"><animateMotion dur={`${2.5+i*.23}s`} begin={`${i*.17}s`} repeatCount="indefinite" path={d}/></circle>)}
    {markers.map(([x,y], i) => <g key={i}>
      <circle cx={x} cy={y} r=".23" fill="#70ffad" opacity=".24" className={motion ? 'motion-safe:animate-[signal_2.8s_ease-in-out_infinite]' : ''} style={{animationDelay:`${i*.23}s`, animationPlayState:paused?'paused':'running'}}/>
      <circle cx={x} cy={y} r=".133" stroke="#95ffc0" strokeWidth=".025" fill="#23be70" fillOpacity=".22"/>
      <circle cx={x} cy={y} r=".051" fill="#e2ffed"/>
    </g>)}
  </g>
}

export function KenyaMap({ motion = false }: { motion?: boolean }) {
  const id = useId()
  return <svg viewBox="-4.7 -5.7 9.4 11.4" className="h-full w-full overflow-visible" role="img" aria-label="Outline of Kenya with illustrative network markers, not operational locations">
    <MapPaint id={id}/><KenyaShape id={id}/><Network id={id} motion={motion}/>
  </svg>
}

type Dot = [number, number, number, number, number]
export default function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const regional = useRef<SVGGElement>(null)
  const nearbyLabels = useRef<SVGGElement>(null)
  const kenya = useRef<SVGGElement>(null)
  const network = useRef<SVGGElement>(null)
  const resume = useRef<() => void>(()=>{})
  const pausedRef = useRef(false)
  const [phase, setPhase] = useState(-1)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const id = useId()

  useEffect(() => {
    const canvasNode = canvas.current
    const ctx = canvasNode?.getContext('2d')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = matchMedia('(max-width: 640px)').matches
    const rotationEnd = 7.2
    const finish = 14.7
    const density = mobile ? 1.65 : 1.12
    let frame = 0, disposed = false
    let elapsed = 0, previous = 0, rendered = 0, stage = -1
    const img = new Image()
    const dots: Dot[] = []

    function draw(time: number) {
      const zoom = ease(time, rotationEnd, 10)
      const detail = ease(time, 7.75, 9.85)
      const emerge = ease(time, 9.35, 11.4)
      const expand = ease(time, 11.05, 13.65)
      const signals = ease(time, 13.65, finish)
      const next = time >= 13.65 ? 4 : time >= 11.05 ? 3 : time >= 9.35 ? 2 : time >= rotationEnd ? 1 : 0
      if (stage !== next) { stage = next; setPhase(next) }

      // The vector map and globe share the exact same orthographic camera.
      // Kenya stays registered to its border until the expansion starts.
      const mapScale = blend(265 * rad, regionScale, zoom)
      const mapY = blend(sceneCenter, 338, zoom)
      regional.current?.setAttribute('transform', `translate(${sceneCenter} ${mapY}) scale(${mapScale})`)
      regional.current?.setAttribute('opacity', String(detail * blend(1,.17,expand)))
      nearbyLabels.current?.setAttribute('opacity', String(ease(time,8.85,9.85) * (1-expand)))
      kenya.current?.setAttribute('transform', `translate(${sceneCenter} ${blend(mapY,330,expand)}) scale(${blend(mapScale,finalScale,expand)})`)
      kenya.current?.setAttribute('opacity', String(emerge))
      network.current?.setAttribute('opacity', String(signals))
      if (!ctx || !canvasNode) return
      ctx.clearRect(0,0,680,680)
      if (detail >= 1 || !dots.length) return

      // Start opposite East Africa and stop exactly half a turn later.
      const turn = clamp(time / rotationEnd)
      // Integrate a smoothstep speed ramp with a constant-speed middle.
      const ramp = (v: number) => v*v*v*(1-v/2)
      const orbit = turn < .14 ? .14*ramp(turn/.14)/.81
        : turn > .76 ? 1-.24*ramp((1-turn)/.24)/.81
        : (turn-.07)/.81
      const lon = centerLon - (1-orbit) * Math.PI
      const s = Math.sin(lon), co = Math.cos(lon)
      const r = mapScale / rad
      const c = sceneCenter
      const shade = ctx.createRadialGradient(c-r*.29,mapY-r*.38,r*.07,c,mapY,r)
      shade.addColorStop(0,'#18584c'); shade.addColorStop(.53,'#0d332e'); shade.addColorStop(.9,'#071b23'); shade.addColorStop(1,'#19473c')
      ctx.globalAlpha = 1-detail
      ctx.beginPath(); ctx.arc(c,mapY,r,0,Math.PI*2)
      ctx.fillStyle = shade; ctx.shadowColor = '#35f69d'; ctx.shadowBlur = mobile ? 12 : 27
      ctx.fill(); ctx.shadowBlur = 0
      ctx.strokeStyle='#68edacaa'; ctx.lineWidth=1.3; ctx.stroke()
      const buckets = Array.from({length: 12}, () => new Path2D())
      const st = Math.sin(tilt), ct = Math.cos(tilt)
      for (const [xx,y,zz,color,seed] of dots) {
        const x = xx*co-zz*s, depth = xx*s+zz*co
        const z = depth*ct+y*st
        if (z <= 0) continue
        const yy = y*ct-depth*st
        const px = c+x*r, py = mapY-yy*r
        if (px < -4 || px > 684 || py < -4 || py > 684) continue
        const light = clamp(.31+.5*z-.30*x+.29*yy+seed*.29)
        const b = color ? 3+Math.min(8,Math.floor(light*8)+(color>150 ? 1 : 0)) : Math.min(2,Math.floor(light*3))
        const size = (color ? .61+1.3*z : .46+.45*z) * (mobile ? 1.3 : 1)
        buckets[b].rect(px-size/2,py-size/2,size,size)
      }
      buckets.forEach((path,i) => {ctx.fillStyle = i<3 ? `rgba(75,170,146,${.11+i*.11})` : `rgba(${25+i*7},${117+i*12},${74+i*8},${.28+i*.062})`; ctx.fill(path)})
      ctx.globalAlpha = 1
    }

    function tick(now: number) {
      frame = 0
      if (disposed || pausedRef.current || reduced.matches) { previous=0; return }
      if (previous) elapsed = Math.min(finish,elapsed+Math.min(64,now-previous)*(mobile?1.18:1)/1000)
      previous = now
      if (now-rendered >= (mobile ? 31 : 15) || elapsed >= finish) { draw(elapsed); rendered=now }
      if (elapsed < finish) frame = requestAnimationFrame(tick)
    }
    function play() {
      previous = 0
      if (elapsed < finish && !frame && dots.length && !reduced.matches && !pausedRef.current) frame = requestAnimationFrame(tick)
    }
    resume.current = play
    function syncPreference() {
      setReducedMotion(reduced.matches)
      cancelAnimationFrame(frame); frame=0
      elapsed = finish
      draw(finish)
    }
    if (!ctx || !canvasNode) draw(finish)
    else {
      const resolution = mobile ? 480 : 680
      canvasNode.width = resolution; canvasNode.height = resolution
      ctx.setTransform(resolution/680,0,0,resolution/680,0,0)
      if (reduced.matches) { elapsed=finish; draw(finish) }
      img.onload = () => {
        if (disposed) return
        const buffer = document.createElement('canvas')
        buffer.width = img.width; buffer.height = img.height
        const pixels = buffer.getContext('2d')
        if (!pixels) { draw(finish); return }
        pixels.drawImage(img,0,0)
        const values = pixels.getImageData(0,0,img.width,img.height).data
        for (let lat=-88;lat<=88;lat+=density) {
          const phi = lat*rad, cp = Math.cos(phi), sp = Math.sin(phi)
          const step = density/Math.max(.08,cp)
          for (let lon=-179.9;lon<180;lon+=step) {
            const theta=lon*rad
            const color = values[(Math.floor((90-lat)*img.height/180)*img.width+Math.floor((lon+180)*img.width/360))*4]
            const seed = Math.sin(lon*12.9898+lat*78.233)*.5+.5
            if (!color && seed<.39) continue
            dots.push([cp*Math.sin(theta),sp,cp*Math.cos(theta),color,seed])
          }
        }
        if (!reduced.matches && elapsed < finish) { draw(0); play() }
      }
      img.onerror = () => { if (!disposed) draw(finish) }
      img.src = earthTexture
    }
    reduced.addEventListener('change',syncPreference)
    return () => { disposed=true; cancelAnimationFrame(frame); reduced.removeEventListener('change',syncPreference) }
  }, [])

  function togglePause() {
    const next = !pausedRef.current
    pausedRef.current = next
    setPaused(next)
    if (next) svg.current?.pauseAnimations()
    else { svg.current?.unpauseAnimations(); resume.current() }
  }
  const control = 'grid size-11 cursor-pointer place-items-center rounded-full border border-[#58cba7]/45 text-[#8af5bc] transition hover:bg-white/10'
  return <figure className="relative mx-auto aspect-square w-full max-w-[630px] select-none" aria-label="Earth to Kenya: geographical animation with illustrative network markers">
    <div className="pointer-events-none absolute inset-[4%] rounded-full border border-dashed border-[#4cefa1]/20"/>
    <div className="pointer-events-none absolute inset-[8%] rounded-full border border-[#4cefa1]/14"/>
    <div className="pointer-events-none absolute inset-[1%] rounded-full border border-[#4cefa1]/8"/>
    <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(ellipse,#14513b_0%,transparent_72%)] opacity-45"/>
    <canvas aria-hidden="true" ref={canvas} className="absolute inset-0 h-full w-full"/>
    <svg ref={svg} viewBox="0 0 680 680" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_54%,transparent_74%)]">
      <MapPaint id={id}/>
      <g ref={regional} opacity="0">
        <g fill="#10372f" stroke="#54a786" strokeWidth=".075" strokeLinejoin="round">
          {Object.entries(countries).map(([name,d])=><path key={name} d={d} fillRule="evenodd"/>)}
          <path d={kenyaBorder}/>
        </g>
        <g fill="#0a2327" stroke="#3c8d76" strokeWidth=".05">{lakes.map((d,i)=><path key={i} d={d}/>)}</g>
        <g ref={nearbyLabels} opacity="0" className="hidden xl:inline" fill="#b3d1c7" fontSize="1.14" fontWeight="700" letterSpacing=".07" textAnchor="middle">
          <text x="2" y="-10">ETHIOPIA</text><text x="-7.2" y="-5.7">SOUTH SUDAN</text>
          <text x="-5.6" y="-1">UGANDA</text><text x="8.9" y="-3.2">SOMALIA</text>
          <text x="-3.2" y="8">TANZANIA</text><text x="12" y="7" fill="#9ebfb8">INDIAN OCEAN</text>
        </g>
      </g>
      <g ref={kenya} opacity="0" className="drop-shadow-[0_0_17px_#31f58c77]">
        <KenyaShape id={id}/>
        <g ref={network} opacity="0"><Network id={id} motion={phase===4&&!reducedMotion} paused={paused}/></g>
      </g>
    </svg>
    <div className="absolute top-[5%] right-[1%] flex items-center gap-2 border border-[#51f0a3]/25 bg-[#071b20]/95 px-2.5 py-2 font-mono text-xs tracking-[.12em] text-[#98f6bf] uppercase sm:top-[8%]"><span className="size-1.5 rounded-full bg-[#4ffc9d] shadow-[0_0_10px_#4ffc9d]"/> {phase >= 2 ? 'Kenya' : phase === 1 ? 'East Africa' : 'Earth'}</div>
    <figcaption className="absolute inset-x-0 bottom-0 flex min-h-11 items-center justify-between gap-2 sm:bottom-[3%]">
      <div className="font-mono text-xs leading-5 tracking-wider text-[#a5c7c3]"><span className="text-[#64edab]">0{Math.max(phase,0)+1} / 05</span><span className="ml-2">{stages[Math.max(phase,0)]}</span></div>
      {!reducedMotion && <div className="flex gap-2">
        <button type="button" onClick={togglePause} className={control} aria-label={paused?'Play animation':'Pause animation'}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">{paused ? <path d="M8 4l13 8-13 8z"/> : <path d="M6 4h4v16H6zm8 0h4v16h-4z"/>}</svg>
        </button>
      </div>}
    </figcaption>
  </figure>
}
