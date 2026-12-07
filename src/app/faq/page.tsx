import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const questions = [
  ["What is R-Alpha?", "R-Alpha is an independent initiative exploring and building technology-led ventures."],
  ["Are all ventures launched?", "No. Ventures are at different stages, including concept, planning and development. Their current status is shown on their individual pages."],
  ["Can I collaborate with R-Alpha?", "Yes. Use the contact page to share a partnership, research, product or collaboration proposal."],
  ["Is R-Alpha a registered company?", "R-Alpha is currently presented as an independent initiative. The website does not claim that a legal entity has been registered."],
  ["Where can I see project progress?", "Visit the Updates page for published progress notes and each venture page for its current direction and roadmap."],
  ["How can I report a website issue?", "Use the feedback control or contact page and include the page name and a short description of the issue."],
];

export default function Page() {
  return (
    <main className="profile-shell">
      <Link href="/" className="profile-back">← Back to R-Alpha</Link>
      <div className="profile-kicker">R-ALPHA · GLOBAL ECOSYSTEM</div>
      <h1>Frequently Asked Questions</h1>
      <p className="profile-intro">Answers about R-Alpha, its ecosystem and the current stage of projects.</p>
      <section className="profile-focus">
        <h2>Frequently asked</h2>
        <div className="profile-faq-list">
          {questions.map(([question, answer], index) => (
            <details key={question}>
              <summary><span>{String(index + 1).padStart(2, "0")}</span>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <Link href="/#ecosystem" className="profile-cta">Explore the ecosystem <ArrowUpRight size={16}/></Link>
    </main>
  );
}
