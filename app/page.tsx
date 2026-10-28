import { DitherField } from "./components/DitherField";
import { EntryLoader } from "./components/EntryLoader";
import { DitherModel } from "./components/DitherModel";
import { ContactModal } from "./components/ContactModal";
import { ContactSection } from "./components/ContactSection";
import { Navbar } from "./components/Navbar";
import { Typewriter } from "./components/Typewriter";
import { WorkSection } from "./components/WorkSection";

/* Experiment branch: the home is replaced by the dithered 3D model alone.
   The previous page.tsx lives on `main`. The tall spacer exists only so the
   scroll-driven uniform can be seen working. */
export default function Home() {
  return (
    <>
      <DitherField shape={0} returnTo="work" />
      <DitherModel />
      <Navbar />
      <EntryLoader />
      <ContactModal />
      <main
        style={{
          position: "relative",
          zIndex: 1,
          color: "var(--old-white)",
          fontFamily: "var(--font-display)",
        }}
      >
        <section
          style={{
            height: "100vh",
            display: "grid",
            placeItems: "center",
            textAlign: "center",
            padding: "0 24px",
          }}
        >
          <Typewriter
            as="h1"
            trigger="entry"
            text="Great products deserve better than AI slop."
            style={{
              /* wide enough for two lines on a desktop; a phone's container is narrower
                 than this, so there it wraps to three, balanced */
              maxWidth: "24ch",
              fontSize: "clamp(34px, calc(6.4vw - 10px), 86px)",
              fontWeight: 700,
              lineHeight: 1.02,
              textWrap: "balance",
            }}
          />
        </section>
        {/* scroll room for the monitor: turn + approach, a short hold, then its
            exit (see DitherModel phase constants). The tail beyond the exit is
            the breathing room before the Work list, whose preview frame shows
            up ~50svh before its first row. */}
        <div style={{ height: "190vh" }} />
        <WorkSection />
        <ContactSection />
      </main>
    </>
  );
}
