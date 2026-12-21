// Mirrored in epicenter-components-react/src/utils — keep the two in step.

/** How a search term joins the one before it */
export type SearchOperator = 'AND' | 'OR'

/** One term in a multi-term search */
export interface SearchQuery {
  /** How this term joins the previous one. Ignored on the first term. */
  operator: SearchOperator
  text: string
}

/**
 * A parsed search: groups of terms, where an item matches when every term in
 * at least one group matches. `a AND b OR c` is `[['a', 'b'], ['c']]`.
 */
export type SearchTerms = string[][]

/** Groups an ordered list of queries, with AND binding tighter than OR */
export const toSearchTerms = (queries: SearchQuery[]): SearchTerms => {
  const groups: SearchTerms = []

  queries.forEach(({ operator, text }, index) => {
    if (index > 0 && operator === 'AND') {
      groups[groups.length - 1].push(text)
    } else {
      groups.push([text])
    }
  })

  return groups
}

/** Whether `text` satisfies the search, ignoring case. An empty search matches. */
export const matchesSearchTerms = (text: string, terms: SearchTerms): boolean => {
  if (!terms.length) return true

  const haystack = text.toLowerCase()
  return terms.some(group => group.every(term => haystack.includes(term.toLowerCase())))
}

/**
 * Splits what was typed into a term and an operator prefix: `AND malware`.
 * The first term has nothing to join, so there AND and OR are ordinary words.
 */
export const parseSearchInput = (
  value: string,
  hasQueries: boolean
): { operator: SearchOperator, text: string, typedOperator: boolean } => {
  const trimmed = value.trim()
  const match = hasQueries ? /^(AND|OR)(?:\s+(.*))?$/.exec(trimmed) : null

  return match
    ? { operator: match[1] as SearchOperator, text: match[2] ?? '', typedOperator: true }
    : { operator: 'OR', text: trimmed, typedOperator: false }
}
