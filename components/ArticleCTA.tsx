import { ReviewButton } from './ReviewButton';

export default function ArticleCTA() {
  return (
    <aside className="public-review">
      <h2>Send the page you’d give <em>a referral.</em></h2>
      <p>We’ll follow the link to your calendar and email you the first thing we’d change. The review is free.</p>
      <ReviewButton label="Review my site for free" />
    </aside>
  );
}
