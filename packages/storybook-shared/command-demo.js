// Demo data for the EpCommand stories, shared by the Vue and React Storybooks.
// Icons are framework components, so each Storybook passes its own set in.

const RECIPES = [
  ['Grilled cheese', ['bread', 'cheddar', 'butter']],
  ['Tomato soup', ['tomato', 'onion', 'cream', 'basil']],
  ['Chicken tikka masala', ['chicken', 'yogurt', 'garam masala', 'tomato']],
  ['Pad thai', ['rice noodles', 'shrimp', 'peanut', 'lime']],
  ['Shakshuka', ['egg', 'tomato', 'pepper', 'cumin']],
  ['Banana bread', ['banana', 'flour', 'butter', 'sugar']],
  ['Caesar salad', ['romaine', 'parmesan', 'anchovy', 'crouton']],
  ['Beef chili', ['beef', 'bean', 'chili', 'tomato']],
  ['Lemon garlic salmon', ['salmon', 'lemon', 'garlic', 'butter']],
  ['Mushroom risotto', ['arborio', 'mushroom', 'parmesan', 'stock']],
  ['Black bean tacos', ['black bean', 'tortilla', 'lime', 'cilantro']],
  ['Pancakes', ['flour', 'egg', 'milk', 'butter']],
  ['Pesto pasta', ['basil', 'pine nut', 'parmesan', 'spaghetti']],
  ['French onion soup', ['onion', 'gruyere', 'bread', 'stock']],
  ['Chocolate chip cookies', ['chocolate', 'flour', 'butter', 'sugar']],
  ['Green curry', ['coconut milk', 'green curry paste', 'chicken', 'basil']],
  ['Margherita pizza', ['mozzarella', 'tomato', 'basil', 'dough']],
  ['Greek salad', ['cucumber', 'feta', 'olive', 'tomato']],
  ['Carbonara', ['spaghetti', 'egg', 'pecorino', 'guanciale']],
  ['Apple crumble', ['apple', 'oat', 'butter', 'cinnamon']],
]

const LINKS = [
  ['Serious Eats: The food lab', 'https://www.seriouseats.com/'],
  ['NYT Cooking', 'https://cooking.nytimes.com/'],
  ['Budget Bytes', 'https://www.budgetbytes.com/'],
]

const FAVORITES = new Set(['grilled-cheese', 'pad-thai', 'carbonara'])

export const slugify = text =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const recipeItems = () =>
  RECIPES.map(([label, ingredients]) => ({
    id: `recipe:${slugify(label)}`,
    label,
    keywords: ingredients,
    meta: 'Recipe',
    actionLabel: 'Open recipe',
    to: '/',
    data: { favorite: FAVORITES.has(slugify(label)) },
  }))

export const linkItems = () =>
  LINKS.map(([label, href]) => ({
    id: `link:${slugify(label)}`,
    label,
    meta: 'Link',
    href,
    target: '_blank',
    actionLabel: 'Open link',
  }))

export const scopes = [
  { id: 'recipes', label: 'Recipes', prefix: '#', placeholder: 'Search recipes…' },
  { id: 'links', label: 'Links', prefix: '@', placeholder: 'Search links…' },
  { id: 'commands', label: 'Commands', prefix: '>', placeholder: 'Run a command…' },
]

/** Every kind of row EpCommand supports, in one palette. */
export const demoGroups = (icons, log) => {
  const recipes = recipeItems()

  return [
    {
      id: 'suggestions',
      label: 'Suggestions',
      items: [
        {
          id: 'new-file',
          label: 'New file',
          icon: icons.add,
          shortcut: ['mod', 'shift', 'n'],
          onSelect: () => log('Created a new file'),
        },
        {
          id: 'search-docs',
          label: 'Search documentation',
          description: 'Opens the docs in a new tab',
          icon: icons.search,
          href: 'https://ui.shadcn.com/docs/components/command',
          target: '_blank',
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: icons.settings,
          shortcut: ['mod', ','],
          onSelect: () => log('Opened settings'),
        },
      ],
    },
    {
      id: 'navigation',
      label: 'Go to',
      items: [
        { id: 'home', label: 'Home', icon: icons.home, to: '/', meta: 'Page' },
        {
          id: 'library',
          label: 'Library',
          icon: icons.link,
          to: '/library',
          meta: 'Page',
        },
        {
          id: 'billing',
          label: 'Billing',
          description: 'Requires an admin',
          icon: icons.settings,
          meta: 'Page',
          disabled: true,
        },
      ],
    },
    {
      id: 'preferences',
      label: 'Preferences',
      items: [
        {
          id: 'theme',
          label: 'Change theme…',
          icon: icons.paint,
          children: [
            {
              id: 'themes',
              label: 'Theme',
              items: [
                ['light', 'Light', icons.sun],
                ['dark', 'Dark', icons.moon],
                ['system', 'System', icons.computer],
              ].map(([id, label, icon]) => ({
                id,
                label,
                icon,
                onSelect: () => log(`Theme: ${label}`),
              })),
            },
          ],
        },
        {
          id: 'language',
          label: 'Change language…',
          icon: icons.settings,
          children: [
            {
              id: 'languages',
              label: 'Language',
              items: ['English', 'Español', 'Français', 'Deutsch', '日本語'].map(
                language => ({
                  id: `language:${language}`,
                  label: language,
                  onSelect: () => log(`Language: ${language}`),
                }),
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'commands',
      label: 'Commands',
      scope: 'commands',
      items: [
        {
          id: 'all-recipes',
          label: 'All recipes',
          icon: icons.list,
          meta: 'Command',
          children: [{ id: 'all', label: 'Recipes', items: recipes }],
        },
        {
          id: 'favorites',
          label: 'Show favorites',
          icon: icons.star,
          meta: 'Command',
          children: [
            {
              id: 'favs',
              label: 'Favorites',
              items: recipes.filter(item => item.data.favorite),
            },
          ],
        },
        {
          id: 'add-recipe',
          label: 'Add recipe',
          icon: icons.add,
          meta: 'Command',
          view: 'add-recipe',
        },
        {
          id: 'add-link',
          label: 'Add link',
          icon: icons.link,
          meta: 'Command',
          view: 'add-link',
          viewCompact: true,
        },
        {
          id: 'say-hi',
          label: 'Say hello',
          description: 'Stays open',
          meta: 'Command',
          shortcut: ['mod', 'shift', 'h'],
          onSelect: () => log('Hello'),
          closeOnSelect: false,
        },
      ],
    },
    {
      id: 'recipes',
      label: 'Recipes',
      scope: 'recipes',
      searchOnly: true,
      limit: 8,
      items: recipes,
    },
    {
      id: 'links',
      label: 'Links',
      scope: 'links',
      searchOnly: true,
      items: linkItems(),
    },
  ]
}

/** Alternatives to the built-in fuzzy matcher, for the `filter` control. */
export const startsWithFilter = (item, query) =>
  item.label.toLowerCase().startsWith(query.toLowerCase())

/** A fake server: 400 ms, honours the abort signal. */
export const fakeSearch = (query, { signal }) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const q = query.toLowerCase()
      const people = [
        'Ada Lovelace',
        'Alan Turing',
        'Grace Hopper',
        'Katherine Johnson',
        'Linus Torvalds',
        'Margaret Hamilton',
        'Dennis Ritchie',
        'Barbara Liskov',
      ]
      const hits = people.filter(name => name.toLowerCase().includes(q))

      resolve(
        hits.length
          ? [
              {
                id: 'people',
                label: `People matching “${query}”`,
                items: hits.map(name => ({
                  id: `person:${slugify(name)}`,
                  label: name,
                  meta: 'Person',
                })),
              },
            ]
          : [],
      )
    }, 400)

    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

/**
 * Opening transitions for EpCommandDialog, as values for its start-state
 * custom properties. The panel always settles at full size, in place, sharp.
 */
// The component's default is Spring; the others ease out quickly.
const easeOut = {
  duration: 'var(--duration--fast)',
  'timing-function': 'var(--ease--out)',
}

export const dialogTransitions = {
  'Spring': {},
  'Fade and scale': { ...easeOut, scale: '0.98' },
  'Fade': { ...easeOut, scale: '1' },
  'Slide down': { ...easeOut, scale: '1', 'translate-y': '-1.6rem' },
  'Slide up': { ...easeOut, scale: '1', 'translate-y': '1.6rem' },
  'Zoom out': { ...easeOut, scale: '1.04' },
  'Blur': { ...easeOut, scale: '1', filter: 'blur(0.6rem)' },
  'None': { duration: '0s' },
}

/** The CSS rule a transition preset needs, as a consumer would write it. */
export const dialogTransitionRule = name => {
  const declarations = Object.entries(dialogTransitions[name] ?? {})
    .map(([key, value]) => `--ep-command-dialog-${key}: ${value};`)
    .join(' ')
  return declarations ? `.ep-command-dialog { ${declarations} }` : ''
}
