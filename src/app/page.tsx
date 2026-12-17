import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Work from "@/components/Work";
import Skills from "@/components/Skills";
import Marquee from "@/components/Marquee";
import Path from "@/components/Path";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Work />
        <Marquee />
        <Skills />
        <Path />
        <Contact />
      </main>
    </>
  );
}
