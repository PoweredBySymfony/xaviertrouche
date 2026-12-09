import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  intro?: string;
  id?: string;
}

export const SectionHeading = ({ eyebrow, title, intro, id }: SectionHeadingProps) => (
  <Reveal className="text-center mb-12 max-w-2xl mx-auto">
    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
      <span className="w-1.5 h-1.5 rounded-full bg-cyan" aria-hidden="true" />
      {eyebrow}
    </span>
    <h2 id={id} className="text-3xl sm:text-4xl mt-4 text-foreground">
      {title}
    </h2>
    {intro && <p className="text-muted-foreground mt-4 text-lg">{intro}</p>}
  </Reveal>
);
