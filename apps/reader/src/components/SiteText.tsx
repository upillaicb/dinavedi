import { getSiteText, type SiteTextKey } from '@dina/content';
import { BilingualText } from './BilingualText';

/** Editor-controlled label: shows in whichever language(s) its entry is set to. */
export async function SiteText({ k, ...props }: { k: SiteTextKey; stacked?: boolean; className?: string; secondaryClassName?: string }) {
  const entry = await getSiteText(k);
  return <BilingualText value={entry} display={entry.display} {...props} />;
}
