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

/** A palette for an app: navigation, actions with shortcuts, settings. */
export const basicGroups = (icons, log) => [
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
        id: 'disabled',
        label: 'Billing',
        description: 'Requires an admin',
        icon: icons.settings,
        meta: 'Page',
        disabled: true,
      },
    ],
  },
]

/** Theme → Light / Dark / System, as a nested page. */
export const nestedGroups = (icons, log) => [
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
              {
                id: 'light',
                label: 'Light',
                icon: icons.sun,
                onSelect: () => log('Theme: light'),
              },
              {
                id: 'dark',
                label: 'Dark',
                icon: icons.moon,
                onSelect: () => log('Theme: dark'),
              },
              {
                id: 'system',
                label: 'System',
                icon: icons.computer,
                onSelect: () => log('Theme: system'),
              },
            ],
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
]

export const scopes = [
  { id: 'recipes', label: 'Recipes', prefix: '#', placeholder: 'Search recipes…' },
  { id: 'links', label: 'Links', prefix: '@', placeholder: 'Search links…' },
  { id: 'commands', label: 'Commands', prefix: '>', placeholder: 'Run a command…' },
]

/** Sous Chef: commands on the home view, recipes and links once you type. */
export const sousChefGroups = (icons, log) => {
  const recipes = recipeItems()

  return [
    {
      id: 'commands',
      scope: 'commands',
      items: [
        {
          id: 'all-recipes',
          label: 'All recipes',
          icon: icons.list,
          meta: 'Command',
          children: [{ id: 'all', items: recipes }],
        },
        {
          id: 'favorites',
          label: 'Show favorites',
          icon: icons.star,
          meta: 'Command',
          children: [
            { id: 'favs', items: recipes.filter(item => item.data.favorite) },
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
          meta: 'Command',
          shortcut: ['mod', 'shift', 'h'],
          onSelect: () => log('Hello from Sous Chef'),
          closeOnSelect: false,
        },
      ],
    },
    { id: 'recipes', scope: 'recipes', searchOnly: true, items: recipes },
    { id: 'links', scope: 'links', searchOnly: true, items: linkItems() },
  ]
}

/** 5,000 rows that only appear once you search. */
export const largeGroups = () => {
  const adjectives = ['Quick', 'Smoky', 'Crispy', 'Spicy', 'Creamy', 'Zesty', 'Hearty', 'Sweet', 'Tangy', 'Rustic']
  const dishes = RECIPES.map(([label]) => label)
  const items = []

  for (let i = 0; i < 5000; i++) {
    const adjective = adjectives[i % adjectives.length]
    const dish = dishes[Math.floor(i / adjectives.length) % dishes.length]
    items.push({
      id: `row-${i}`,
      label: `${adjective} ${dish.toLowerCase()} #${i + 1}`,
      meta: 'Recipe',
    })
  }

  return [
    {
      id: 'tips',
      label: 'Try',
      items: [{ id: 'tip', label: 'Type to search 5,000 recipes', disabled: true }],
    },
    { id: 'index', label: 'Recipes', searchOnly: true, limit: 50, items },
  ]
}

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
