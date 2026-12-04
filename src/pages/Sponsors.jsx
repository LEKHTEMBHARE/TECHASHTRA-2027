import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sponsors } from '../data/sponsors'

export default function Sponsors(){
  return <section className="page-shell sponsors-page"><span className="eyebrow-cosmic">PARTNERS & COLLABORATORS</span><h1>OUR <em>SPONSORS</em></h1><p>The visionary partners powering the future at TechAlfa 2.0.</p><div className="partner-card"><Star/><span>COMING SOON</span><div className="partner-list">{sponsors.map(sponsor=><strong key={sponsor.name}>{sponsor.name}</strong>)}</div></div><div className="page-actions"><Link className="gold-button" to="/events">EXPLORE ENVISION <ArrowRight/></Link><a className="outline-button" href="mailto:lekhtembhare@gmail.com?subject=BECOME%20A%20SPONSOR">BECOME A SPONSOR</a></div></section>
}
