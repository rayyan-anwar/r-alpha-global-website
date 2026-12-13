import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Handshake, MessageSquareText } from "lucide-react";

export const metadata = {
  title: "Opportunities | R-Alpha",
  description: "Ways to explore careers, partnerships and collaboration with R-Alpha.",
};

const routes = [
  { title: "Careers & contribution", detail: "See the current areas where future roles and contributions may be announced.", href: "/careers", icon: BriefcaseBusiness, label: "Career information" },
  { title: "Partnerships", detail: "Discuss research, product, technology and business collaboration.", href: "/partnerships", icon: Handshake, label: "Partnership pathway" },
  { title: "General enquiries", detail: "Share a question, proposal or introduction with the R-Alpha team.", href: "/contact", icon: MessageSquareText, label: "Contact R-Alpha" },
];

export default function OpportunitiesPage() {
  return <main className="profile-shell opportunities-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · OPPORTUNITIES</div>
    <h1>Build something<br/>meaningful.</h1>
    <p className="profile-intro">Explore the official routes for career interest, partnerships and collaboration. This page does not advertise unverified vacancies or promise a response timeframe.</p>
    <div className="opportunities-grid">{routes.map(({title,detail,href,icon:Icon,label})=><article key={href}><Icon size={24}/><h2>{title}</h2><p>{detail}</p><Link href={href}>{label} <ArrowUpRight size={15}/></Link></article>)}</div>
  </main>;
}
