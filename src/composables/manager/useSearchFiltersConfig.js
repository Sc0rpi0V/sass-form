import { ref } from 'vue';

const STORAGE_KEY = 'search-filters-config';

export const SEARCH_FILTERS = [
  { key: 'price', label: 'Prix (produits)', group: 'produit' },
  { key: 'size', label: 'Taille (produits)', group: 'produit' },
  { key: 'color', label: 'Couleur (produits)', group: 'produit' },
  { key: 'author', label: 'Auteur (articles)', group: 'article' },
  { key: 'dateCreation', label: 'Date de création (articles)', group: 'article' },
  { key: 'orderBy', label: 'Tri des résultats', group: 'commun' }
];

const defaults = () => Object.fromEntries(SEARCH_FILTERS.map(f => [f.key, true]));

const load = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return { ...defaults(), ...(stored || {}) };
  } catch {
    return defaults();
  }
};

// État partagé entre le formulaire public et le panel admin.
const config = ref(load());

/**
 * Filtres avancés activés ou non sur le formulaire de recherche public.
 */
export function useSearchFiltersConfig() {
  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config.value));
    } catch {
      // stockage indisponible : la configuration reste valable pour la session
    }
  };

  const setFilter = (key, enabled) => {
    config.value = { ...config.value, [key]: Boolean(enabled) };
    persist();
  };

  const reset = () => {
    config.value = defaults();
    persist();
  };

  const reload = () => {
    config.value = load();
  };

  return { config, setFilter, reset, reload };
}

/**
 * Statistiques des recherches enregistrées (fonction pure).
 * @param {Array} searches soumissions de type « search »
 */
export function computeSearchStats(searches) {
  const terms = {};
  const categories = { produit: 0, article: 0, toutes: 0 };
  let withoutResults = 0;

  searches.forEach(s => {
    const term = (s.search || '').trim().toLowerCase();
    if (term) terms[term] = (terms[term] || 0) + 1;
    categories[s.category || 'toutes'] = (categories[s.category || 'toutes'] || 0) + 1;
    if (s.resultsCount === 0) withoutResults++;
  });

  const topTerms = Object.entries(terms)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([term, count]) => ({ term, count }));

  return { total: searches.length, withoutResults, topTerms, categories };
}
