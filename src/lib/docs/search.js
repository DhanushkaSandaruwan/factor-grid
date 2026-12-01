/**
 * Search for the in-app documentation. Pure functions, no I/O.
 *
 * Every word typed must appear somewhere in a topic (title, keywords,
 * summary or body). Matches in the title rank highest, then keywords, then
 * the summary, then the body text.
 */

/** Plain text of a topic's body blocks, for searching. */
export function bodyText(topic) {
  return topic.body
    .flatMap((block) => {
      switch (block.type) {
        case 'p':
        case 'tip':
        case 'warning':
          return [block.text];
        case 'example':
          return [block.title ?? '', block.text];
        case 'list':
        case 'steps':
          return block.items;
        default:
          return [];
      }
    })
    .join(' ');
}

/** Lower-case words of a query, ignoring punctuation. */
export function tokenize(query) {
  return String(query ?? '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * @param {{ id: string, title: string, summary: string, keywords: string[], body: object[] }[]} topics
 * @param {string} query
 * @returns {object[]} matching topics, best match first. Empty query returns all topics unchanged.
 */
export function searchTopics(topics, query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return topics;

  const scored = [];
  for (const topic of topics) {
    const title = topic.title.toLowerCase();
    const keywords = topic.keywords.join(' ').toLowerCase();
    const summary = topic.summary.toLowerCase();
    const body = bodyText(topic).toLowerCase();
    const everything = `${title} ${keywords} ${summary} ${body}`;

    // Every typed word must be found somewhere in the topic.
    if (!tokens.every((token) => everything.includes(token))) continue;

    let score = 0;
    for (const token of tokens) {
      if (title.includes(token)) score += 8;
      if (keywords.includes(token)) score += 4;
      if (summary.includes(token)) score += 2;
      if (body.includes(token)) score += 1;
    }
    scored.push({ topic, score });
  }

  return scored.sort((a, b) => b.score - a.score || a.topic.title.localeCompare(b.topic.title)).map((s) => s.topic);
}
