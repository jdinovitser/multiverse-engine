import { Link } from 'wouter';
import { ArrowRight, Users, BookOpen, Swords, Globe2, Sparkles, BookOpenCheck } from 'lucide-react';
import '../components/comic-book.css';
import { ComicPageView } from '../components/comic-book';
import { sampleBook } from '../components/comic-sample';
import { useLab } from '../hooks/use-lab';
import { useSeo, CategoryChip } from '../components/kit';
import { Sigil } from '../components/sigil';

const EXAMPLES = [
  { name: 'Marrowind the Dream-Sorter', category: 'Monster', line: 'Collects forgotten dreams in jam jars and files them by smell.' },
  { name: 'Captain Unseen', category: 'Hero', line: 'Unbeatable, but only while absolutely nobody is watching.' },
  { name: 'The Baroness of Never-Monday', category: 'Villain', line: 'Wants one weekday erased from every calendar in existence.' },
  { name: 'Edith Quillfast', category: 'Supernatural Being', line: 'A quiet librarian who shelves minutes back where they belong.' },
];

export default function Landing() {
  useSeo('Create the characters. Invent the legends.', 'Comic Lab is a personal writing laboratory for unusual characters, their dossiers, teams, rivalries and stories.');
  const { data } = useLab();
  const counts = [
    { href: '/comics', label: 'My Comics', n: data.comics.length, Icon: BookOpenCheck },
    { href: '/characters', label: 'My Characters', n: data.characters.length, Icon: Users },
    { href: '/teams', label: 'My Teams', n: data.teams.length, Icon: Users },
    { href: '/stories', label: 'My Stories', n: data.stories.length, Icon: BookOpen },
    { href: '/matchups', label: 'Character Matchups', n: data.matchups.length, Icon: Swords },
  ];
  return (
    <div>
      <section className="relative grid items-center gap-10 pb-16 lg:grid-cols-[1.15fr_.85fr]">
        <div className="rise">
          <p className="eyebrow mb-5" style={{ color: 'hsl(var(--orange))' }}>Comic Lab / Multiverse Engine</p>
          <h1 className="display text-5xl font-extrabold sm:text-6xl lg:text-7xl">
            Every universe needs a few <em className="not-italic" style={{ color: 'hsl(var(--orange))' }}>unusual</em> characters.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Create extraordinary monsters, unforgettable heroes and wonderfully questionable villains. Discover their secrets, develop their stories, form unlikely alliances and build a universe that is entirely your own.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/comics" className="btn btn-primary !min-h-12 !px-6 text-base" data-testid="button-make-comic"><BookOpenCheck className="h-4 w-4" />Make a comic book <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/create" className="btn !min-h-12 !px-6 text-base" data-testid="button-create-character">Create a character</Link>
            <Link href="/universe" className="btn !min-h-12 !px-6 text-base" data-testid="button-explore-universe"><Globe2 className="h-4 w-4" />Explore my universe</Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden>
          <div className="absolute inset-6 rounded-full border border-dashed border-[hsl(268_60%_60%/.3)]" />
          <div className="absolute inset-16 rounded-full border border-[hsl(22_88%_56%/.2)]" />
          <div className="float absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><Sigil name="Marrowind" category="Monster" size={200} /></div>
          <div className="absolute left-0 top-4 float" style={{ animationDelay: '-2s' }}><Sigil name="Captain Unseen" category="Hero" size={96} /></div>
          <div className="absolute bottom-6 right-0 float" style={{ animationDelay: '-4s' }}><Sigil name="Baroness" category="Villain" size={110} /></div>
          <div className="absolute bottom-2 left-6 float" style={{ animationDelay: '-1s' }}><Sigil name="Edith" category="Supernatural Being" size={76} /></div>
        </div>
      </section>

      <section aria-labelledby="your-lab" className="mb-16">
        <h2 id="your-lab" className="eyebrow mb-4">Your lab, so far</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {counts.map(({ href, label, n, Icon }, i) => (
            <Link key={href} href={href} className="panel rise group p-5 transition-transform hover:-translate-y-1" style={{ animationDelay: `${i * 70}ms` }} data-testid={`link-quick-${href.slice(1)}`}>
              <Icon className="h-5 w-5 text-muted-foreground" aria-hidden />
              <p className="display mt-4 text-4xl font-extrabold">{n}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground group-hover:text-foreground">{label}<ArrowRight className="h-3.5 w-3.5" /></p>
            </Link>
          ))}
        </div>
        {data.characters.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Your universe is empty. That is the best possible place to start.</p>}
      </section>

      <section aria-labelledby="sample-comic" className="mb-16 grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="eyebrow" style={{ color: 'hsl(var(--orange))' }}>Example page, drawn by the lab</p>
          <h2 id="sample-comic" className="display mt-2 text-3xl font-bold md:text-5xl">Your idea, lettered and inked.</h2>
          <p className="mt-4 text-muted-foreground">Write one sentence. Comic Lab plans the pages, poses your cast, draws every panel as original vector art and letters real speech balloons you can edit word by word. Eight art styles, from midnight noir to storybook pastels.</p>
          <Link href="/comics" className="btn btn-primary mt-6" data-testid="button-sample-make-comic">Start a comic <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="cb-book cb-style-classic -rotate-1 transition-transform hover:rotate-0"><ComicPageView book={sampleBook('classic')} page={sampleBook('classic').pages[0]} /></div>
      </section>

      <section aria-labelledby="examples" className="mb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Examples only, not saved</p><h2 id="examples" className="display mt-2 text-3xl font-bold md:text-4xl">The kind of people who live here</h2></div>
          <Link href="/inspiration" className="btn hidden md:inline-flex"><Sparkles className="h-4 w-4" />More starting points</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLES.map((e, i) => (
            <article key={e.name} className="panel panel-ink halftone rise p-5" style={{ animationDelay: `${i * 90}ms` }}>
              <Sigil name={e.name} category={e.category} size={72} />
              <div className="mt-4"><CategoryChip category={e.category} /></div>
              <h3 className="display mt-3 text-xl font-bold">{e.name}</h3>
              <p className="prose-lab mt-2 !text-base">{e.line}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="how" className="panel grid gap-8 p-6 md:grid-cols-4 md:p-10">
        <h2 id="how" className="display text-3xl font-bold md:col-span-4">How the lab works</h2>
        {[
          ['01', 'Invent', 'Start with one odd sentence. The lab writes a twelve-part dossier you can edit line by line.'],
          ['02', 'Connect', 'Link characters as rivals, mentors or long-lost siblings. Suggestions never overwrite your history.'],
          ['03', 'Assemble', 'Form teams, then pit characters or teams against each other in written matchups.'],
          ['04', 'Continue', 'Write stories in chapters and come back later to add the next one.'],
        ].map(([n, t, d]) => (
          <div key={n}><p className="eyebrow" style={{ color: 'hsl(var(--violet))' }}>{n}</p><h3 className="display mt-2 text-xl font-bold">{t}</h3><p className="mt-2 text-muted-foreground">{d}</p></div>
        ))}
      </section>
    </div>
  );
}
