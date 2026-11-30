import AgenticBuilder from "@/components/agentic/AgenticBuilder";
import AgenticHero from "@/components/agentic/AgenticHero";
import ReplayButton from "@/components/agentic/ReplayButton";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import Nav from "@/components/sections/Nav";
import Projects from "@/components/sections/Projects";
import Wins from "@/components/sections/Wins";
import { getGithubData } from "@/lib/github";

export const revalidate = 86400;

export default async function Page() {
  const data = await getGithubData();
  return (
    <>
      {/* Builder first, so its Skip button is the first focusable element after the skip link. */}
      <AgenticBuilder />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <AgenticHero />
        <Wins />
        <Projects now={data.now} earlier={data.earlier} />
        <About profile={data.profile} />
        <Contact />
      </main>
      <Footer fetchedAt={data.fetchedAt} extra={<ReplayButton />} />
    </>
  );
}
