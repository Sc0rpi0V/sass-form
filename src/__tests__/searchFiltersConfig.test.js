import { beforeEach, describe, expect, it } from 'vitest'
import { computeSearchStats, useSearchFiltersConfig } from '@/composables/manager/useSearchFiltersConfig'

describe('useSearchFiltersConfig', () => {
  beforeEach(() => {
    localStorage.clear()
    useSearchFiltersConfig().reset()
  })

  it('active tous les filtres par défaut', () => {
    const { config } = useSearchFiltersConfig()
    expect(Object.values(config.value).every(Boolean)).toBe(true)
  })

  it('partage et persiste la configuration', () => {
    useSearchFiltersConfig().setFilter('color', false)

    expect(useSearchFiltersConfig().config.value.color).toBe(false)
    expect(JSON.parse(localStorage.getItem('search-filters-config')).color).toBe(false)

    const other = useSearchFiltersConfig()
    other.reload()
    expect(other.config.value.color).toBe(false)
    expect(other.config.value.size).toBe(true)
  })
})

describe('computeSearchStats', () => {
  it('compte les recherches, les termes et les catégories', () => {
    const stats = computeSearchStats([
      { search: 'Chaussures', category: 'produit', resultsCount: 3 },
      { search: 'chaussures ', category: 'produit', resultsCount: 2 },
      { search: 'vue', category: 'article', resultsCount: 0 },
      { search: '', category: null, resultsCount: 10 }
    ])

    expect(stats.total).toBe(4)
    expect(stats.withoutResults).toBe(1)
    expect(stats.topTerms).toEqual([{ term: 'chaussures', count: 2 }, { term: 'vue', count: 1 }])
    expect(stats.categories).toEqual({ produit: 2, article: 1, toutes: 1 })
  })
})
