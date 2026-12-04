import { Link, Camera, Code2 } from 'lucide-react'
import { teamGroups } from '../data/team'

export default function Team(){
  return <div className="inner-page team-page"><section className="page-hero compact"><span className="eyebrow-cosmic">THE PEOPLE BEHIND ENVISION</span><h1>OUR <em>ORBIT</em></h1></section>{teamGroups.map(group=><section className="team-group" key={group.title}><h2><span/> {group.title} <span/></h2><div className="team-grid">{group.members.map((member,i)=><article className="team-card" key={member.name+i}><div className="card-banner">{member.name}</div><div className="team-emblem">{member.name.split(' ').map(v=>v[0]).join('').slice(0,2)}</div><div className="team-photo">{member.photo?<img src={member.photo} alt={member.name}/>:<span>{member.name.split(' ').map(v=>v[0]).join('').slice(0,2)}</span>}</div><p>{member.role}</p><div className="team-social"><a href="#" aria-label={`${member.name} LinkedIn`}><Link/></a><a href="#" aria-label={`${member.name} Instagram`}><Camera/></a><a href="#" aria-label={`${member.name} GitHub`}><Code2/></a></div></article>)}</div></section>)}</div>
}
