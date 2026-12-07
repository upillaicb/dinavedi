import { articlePath, getArticle, getCurrentAlert } from '@dina/content';
import type { AlertState } from '@/components/BreakingBanner';

export async function currentAlertState(): Promise<AlertState> {
  const alert = await getCurrentAlert();
  const article = alert?.articleId ? await getArticle(alert.articleId) : null;
  return { alert, href: article ? articlePath(article) : null };
}
