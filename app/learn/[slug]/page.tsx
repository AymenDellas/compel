import { getAllArticles, getArticleBySlug } from '@/lib/markdown';
import ArticleCTA from '@/components/ArticleCTA';
import Breadcrumbs from '@/components/Breadcrumbs';
import Footer from '@/components/Footer';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const articles = getAllArticles();
  return articles.map((article: any) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  let article;
  try {
    article = await getArticleBySlug(resolvedParams.slug);
  } catch (error) {
    return { title: 'Not Found' };
  }

  if (!article) {
    return { title: 'Not Found' };
  }

  const title = article.title || 'Article';
  const description = article.excerpt || article.description || '';

  return {
    title: `${title} | Compel`,
    description,
    alternates: {
      canonical: `https://getcompel.co/learn/${resolvedParams.slug}`,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `https://getcompel.co/learn/${resolvedParams.slug}`,
      publishedTime: article.date,
      modifiedTime: article.updated,
      authors: ['Compel'],
      images: [{ url: 'https://getcompel.co/opengraph-image' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://getcompel.co/opengraph-image'],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const resolvedParams = await params;
  let article;
  try {
    article = await getArticleBySlug(resolvedParams.slug);
  } catch (error) {
    notFound();
  }

  if (!article) {
    notFound();
  }

  const articles = new Map(getAllArticles().map(item => [item.slug, item]));
  const suggested: string[] = Array.isArray(article.related) ? article.related : [];
  const relatedArticles = suggested.flatMap(slug => articles.get(slug) ?? []);
  const isResearch = article.slug === 'discovery-call-length-and-cost';
  const isDurationStudy = article.slug === 'executive-coaching-discovery-call-length';
  const isCase = article.slug === 'compel-application-redesign';
  const dataset = (isResearch || isDurationStudy) && {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: isDurationStudy ? 'Introductory call duration on 22 executive coaching pages' : 'Discovery call length and cost on 11 coaching pages',
    description: article.excerpt,
    url: `https://getcompel.co/learn/${article.slug}`,
    creator: { '@type': 'Organization', name: 'Compel', '@id': 'https://getcompel.co/#organization' },
    datePublished: article.date,
    distribution: {
      '@type': 'DataDownload',
      encodingFormat: 'text/csv',
      contentUrl: isDurationStudy
        ? 'https://getcompel.co/research/executive-discovery-calls-2026-12.csv'
        : 'https://getcompel.co/research/discovery-calls-2026-12.csv',
    },
  };

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    datePublished: article.date,
    ...(article.updated ? { dateModified: article.updated } : {}),
    author: {
      '@type': 'Organization',
      '@id': 'https://getcompel.co/#organization',
      name: 'Compel',
      url: 'https://getcompel.co/about',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Compel',
      url: 'https://getcompel.co',
      logo: {
        '@type': 'ImageObject',
        url: 'https://getcompel.co/brand/compel-logo.png',
      },
    },
    description: article.excerpt || article.description || '',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://getcompel.co/learn/${resolvedParams.slug}`,
    },
    image: 'https://getcompel.co/opengraph-image',
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://getcompel.co',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Learn',
        item: 'https://getcompel.co/learn',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `https://getcompel.co/learn/${resolvedParams.slug}`,
      },
    ],
  };

  return (
    <div className="public-page journal-article">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />

      {dataset && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset).replace(/</g, '\\u003c') }} />}

      <main id="main-content" className="studio-wrap public-content">
        <Breadcrumbs items={[
          { label: 'Home', href: '/' },
          { label: 'Learn', href: '/learn' },
          { label: article.title || 'Article' },
        ]} />

        <article className="mt-8">
          <header className="guide-heading">
            <span>{isResearch || isDurationStudy ? 'Research note' : isCase ? 'Inside Compel' : 'Coaching guide'}</span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
              {article.title}
            </h1>
            <p className="guide-summary">{article.excerpt}</p>
            <div className="guide-meta"><a href="/about">Compel</a>
            {article.date && (
              <time dateTime={article.updated || article.date} className="text-lg text-gray-500 dark:text-zinc-400 font-medium">
                {article.updated && article.updated !== article.date ? 'Updated ' : ''}
                {new Date(article.updated || article.date).toLocaleDateString('en-US', {
                  timeZone: 'UTC',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </time>
            )}
            </div>
          </header>

          {isResearch && <figure className="study-chart">
            <figcaption>What a visitor could see on the page</figcaption>
            {[['Explicitly free', 7], ['Time stated', 6], ['Both details', 4]].map(([label, count]) =>
              <div key={label}><span>{label}</span><meter aria-label={String(label)} min={0} max={11} value={Number(count)} /><strong>{count} of 11</strong></div>
            )}
            <small>Compel · 19 December 2026 · Counts overlap</small>
            <table className="study-counts">
              <caption>How the 11 pages break down</caption>
              <thead><tr><th scope="col">First call</th><th scope="col">Duration given</th><th scope="col">Duration unclear</th></tr></thead>
              <tbody>
                <tr><th scope="row">Explicitly free</th><td>4</td><td>3</td></tr>
                <tr><th scope="row">No clear statement that it’s free</th><td>2</td><td>2</td></tr>
              </tbody>
            </table>
            <small>An unstated price doesn’t mean there was a fee.</small>
          </figure>}

          <div
            className="prose prose-lg prose-blue dark:prose-invert mx-auto text-gray-800 dark:text-zinc-200 leading-relaxed mb-16"
            dangerouslySetInnerHTML={{ __html: article.contentHtml || '' }}
          />
        </article>

        <div data-nosnippet="">
          <ArticleCTA />
        </div>
        {relatedArticles.length > 0 && (
          <section className="mt-16 pt-12 border-t border-zinc-200 ">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              Read next
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedArticles.map((related: any) => (
                <a
                  key={related.slug}
                  href={`/learn/${related.slug}`}
                  className="group block p-5 rounded-xl border border-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                >
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2 line-clamp-2">
                    {related.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 line-clamp-2">
                    {related.excerpt || ''}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}

      </main>

      <Footer />
    </div>
  );
}
