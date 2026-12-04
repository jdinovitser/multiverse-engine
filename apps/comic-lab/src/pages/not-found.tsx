import { EmptyState, NavLinkBtn, useSeo } from '../components/kit';
import { Sigil } from '../components/sigil';

export default function NotFound() {
  useSeo('Page not found', 'This corridor of the lab does not exist.');
  return (
    <EmptyState title="This corridor of the lab is empty" art={<Sigil name="lost" category="Mysterious Creature" size={120} className="float" />}
      action={<><NavLinkBtn href="/" primary>Comic Lab home</NavLinkBtn><NavLinkBtn href="/characters">My Characters</NavLinkBtn><NavLinkBtn href="/create">Create a character</NavLinkBtn></>}>
      The page you asked for does not exist. Your saved characters and stories are safe.
    </EmptyState>
  );
}
