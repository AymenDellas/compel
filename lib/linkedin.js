// Only these two public campaign labels may reach Contacts or session storage.
/** @param {URLSearchParams} params */
export function linkedInChannel(params) {
  if (params.get('utm_source') !== 'linkedin' || params.get('utm_medium') !== 'paid_social') return;
  switch (params.get('utm_content')) {
    case 'post_1': return 'linkedin_post_1';
    case 'post_2': return 'linkedin_post_2';
  }
}
