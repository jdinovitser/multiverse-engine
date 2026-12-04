export type ApplicationId = 'what-if' | 'make-it-weird';

export const APPLICATION_ENTRIES = {
  'what-if': { path: '/apps/what-if/index.html', canonical: '/explore' },
  'make-it-weird': { path: '/apps/make-it-weird/index.html', canonical: '/create' },
} as const;

/** View-only mapping: never rewrite bookmarks, project queries, or stored URLs. */
export function applicationLocation(application: ApplicationId, pathname: string): string {
  const entry = APPLICATION_ENTRIES[application];
  const directory = entry.path.replace(/index\.html$/, '');
  return pathname === entry.path || pathname === directory || pathname === directory.slice(0, -1)
    ? entry.canonical
    : pathname;
}

/** Standalone entries leave their document for destinations owned by the host. */
export function applicationDestination(to: string | URL, origin: string): URL {
  const url = new URL(to, origin);
  if (url.origin !== new URL(origin).origin || !['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Choose a destination within Multiverse Engine.');
  }
  return url;
}

export interface ApplicationNavigation {
  currentProject(): string | null;
  save(id: string): Promise<boolean>;
  report(message: string | null): void;
  open(href: string, replace: boolean): void;
}

/** Injectable boundary so save failures can be verified without disrupting the API. */
export async function navigateApplication(
  to: string | URL, origin: string, navigation: ApplicationNavigation, replace = false,
): Promise<void> {
  try {
    const destination = applicationDestination(to, origin);
    const id = navigation.currentProject();
    if (id && !await navigation.save(id)) {
      navigation.report('Your latest changes could not be saved. Stay here, retry saving, or keep a recovery copy before leaving.');
      return;
    }
    navigation.report(null);
    navigation.open(destination.href, replace);
  } catch (error) {
    navigation.report(error instanceof Error ? error.message : 'Could not open that destination. Your work remains here.');
  }
}
