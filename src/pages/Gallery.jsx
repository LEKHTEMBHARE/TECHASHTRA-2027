import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { galleryImages } from '../data/gallery'

export default function Gallery(){
  const [active,setActive]=useState(0)
  const [lightbox,setLightbox]=useState(null)
  const stage=useRef()
  useEffect(()=>{
    const el=stage.current
    const wheel=e=>{if(e.deltaY>0)setActive(v=>Math.min(galleryImages.length-1,v+1));else setActive(v=>Math.max(0,v-1))}
    el?.addEventListener('wheel',wheel,{passive:true});return()=>el?.removeEventListener('wheel',wheel)
  },[])
  return <section ref={stage} className="gallery-page page-shell"><div className="gallery-copy"><span className="eyebrow-cosmic">VISUAL ARCHIVE</span><h1>THROUGH THE <em>TUNNEL</em></h1><p>SCROLL TO TRAVEL</p></div><div className="tunnel-grid" aria-label="Gallery photo tunnel"><div className="vanishing"/>{galleryImages.map((image,i)=><button className={`tunnel-panel ${i===active?'active':''}`} style={{'--panel-index':i-active}} key={image.title} onClick={()=>setLightbox(i)}><img src={image.src} alt={image.alt}/><span>{image.title}</span></button>)}</div><div className="gallery-progress">{galleryImages.map((_,i)=><button key={i} aria-label={`Photo ${i+1}`} className={i===active?'active':''} onClick={()=>setActive(i)}/>)}</div>
    {lightbox!==null&&<div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Photo viewer"><button className="lightbox-close" onClick={()=>setLightbox(null)} aria-label="Close"><X/></button><button aria-label="Previous photo" onClick={()=>setLightbox(v=>Math.max(0,v-1))}><ChevronLeft/></button><img src={galleryImages[lightbox].src} alt={galleryImages[lightbox].alt}/><button aria-label="Next photo" onClick={()=>setLightbox(v=>Math.min(galleryImages.length-1,v+1))}><ChevronRight/></button></div>}
  </section>
}
