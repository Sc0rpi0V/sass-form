<template>
    <div class="admin-layout">
        <AdminSidebar />
        <div class="admin-content">
            <header class="search-header">
                <div class="container">
                    <div class="header-content">
                        <h1 class="page-title">Gestion des filtres de recherche</h1>
                        <BaseButton variant="secondary" @click="reset">
                            Réactiver tous les filtres
                        </BaseButton>
                    </div>
                </div>
            </header>

            <main class="search-main">
                <div class="container search-grid">
                    <section class="panel" aria-labelledby="filters-title">
                        <h2 id="filters-title" class="panel-title">Filtres avancés proposés aux visiteurs</h2>
                        <p class="panel-help">
                            Les filtres désactivés disparaissent immédiatement du formulaire public « Recherche ».
                        </p>
                        <div v-for="group in groups" :key="group.name" class="filter-group">
                            <h3 class="group-title">{{ group.label }}</h3>
                            <BaseCheckbox
                                v-for="filter in group.filters"
                                :id="`filter-${filter.key}`"
                                :key="filter.key"
                                :label="filter.label"
                                :model-value="config[filter.key]"
                                @update:model-value="setFilter(filter.key, $event)"
                            />
                        </div>
                        <p class="panel-help">{{ enabledCount }} / {{ SEARCH_FILTERS.length }} filtres actifs</p>
                    </section>

                    <section class="panel" aria-labelledby="stats-title">
                        <h2 id="stats-title" class="panel-title">Recherches effectuées</h2>
                        <div class="kpis">
                            <div class="kpi">
                                <span class="kpi-value">{{ stats.total }}</span>
                                <span class="kpi-label">recherches</span>
                            </div>
                            <div class="kpi">
                                <span class="kpi-value">{{ stats.withoutResults }}</span>
                                <span class="kpi-label">sans résultat</span>
                            </div>
                            <div class="kpi">
                                <span class="kpi-value">{{ stats.categories.produit }}</span>
                                <span class="kpi-label">produits</span>
                            </div>
                            <div class="kpi">
                                <span class="kpi-value">{{ stats.categories.article }}</span>
                                <span class="kpi-label">articles</span>
                            </div>
                        </div>

                        <h3 class="group-title">Termes les plus recherchés</h3>
                        <ol v-if="stats.topTerms.length" class="top-terms">
                            <li v-for="item in stats.topTerms" :key="item.term">
                                <span>{{ item.term }}</span>
                                <span class="term-count">{{ item.count }}</span>
                            </li>
                        </ol>
                        <p v-else class="panel-help">
                            Aucune recherche pour le moment : lancez-en une depuis la page « Recherche ».
                        </p>

                        <h3 v-if="recent.length" class="group-title">Dernières recherches</h3>
                        <ul v-if="recent.length" class="recent">
                            <li v-for="item in recent" :key="item.id">
                                <strong>{{ item.search || '(sans terme)' }}</strong>
                                <span class="recent-meta">
                                    {{ item.category || 'toutes catégories' }} · {{ item.resultsCount }} résultat(s) · {{ formatDate(item.submittedAt) }}
                                </span>
                            </li>
                        </ul>
                    </section>
                </div>
            </main>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import AdminSidebar from '@/components/admin/sidebar/AdminSidebar.vue';
import BaseButton from '@/components/ui/base/BaseButton.vue';
import BaseCheckbox from '@/components/ui/base/BaseCheckbox.vue';
import { useSubmissions } from '@/composables/submissions/useSubmissions';
import {
    SEARCH_FILTERS,
    computeSearchStats,
    useSearchFiltersConfig
} from '@/composables/manager/useSearchFiltersConfig';

const { config, setFilter, reset } = useSearchFiltersConfig();
const { submissions } = useSubmissions();

const GROUP_LABELS = { produit: 'Produits', article: 'Articles', commun: 'Commun' };
const groups = Object.entries(GROUP_LABELS).map(([name, label]) => ({
    name,
    label,
    filters: SEARCH_FILTERS.filter(f => f.group === name)
}));

const enabledCount = computed(() => SEARCH_FILTERS.filter(f => config.value[f.key]).length);

const searches = computed(() => submissions.value.filter(s => s.formType === 'search'));
const stats = computed(() => computeSearchStats(searches.value));
const recent = computed(() => searches.value.slice(0, 8));

const formatDate = (iso) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
</script>

<style scoped lang="scss">
@use '@/assets/styles/index' as *;

.admin-layout {
  display: flex;
  min-height: 100vh;
}

.admin-content {
  flex: 1;
  margin-left: 0;
  background: #f3f4f6;

  @include tablet {
    margin-left: 250px;
  }
}

.search-header {
  background: $color-background;
  border-bottom: 1px solid $color-border;
  padding: $spacing-xl 0;
  box-shadow: $shadow-sm;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: $spacing-lg;
  flex-wrap: wrap;
}

.page-title {
  font-size: $font-size-3xl;
  font-weight: 700;
  color: $color-text;
  margin: 0;

  @include tablet {
    font-size: $font-size-4xl;
  }
}


.search-main {
  padding: $spacing-2xl 0;
}

.search-grid {
  display: grid;
  gap: $spacing-xl;
  grid-template-columns: 1fr;

  @include desktop {
    grid-template-columns: 1fr 1fr;
  }
}

.panel {
  @include card;
}

.panel-title {
  font-size: $font-size-xl;
  font-weight: 600;
  margin: 0 0 $spacing-sm;
}

.panel-help {
  color: $color-text-light;
  font-size: $font-size-sm;
}

.filter-group {
  margin-top: $spacing-lg;
}

.group-title {
  font-size: $font-size-base;
  font-weight: 600;
  margin: $spacing-lg 0 $spacing-sm;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-md;
  margin-top: $spacing-lg;

  @include tablet {
    grid-template-columns: repeat(4, 1fr);
  }
}

.kpi {
  background: $color-background-hover;
  border: 1px solid $color-border;
  border-radius: $border-radius-md;
  padding: $spacing-md;
  display: flex;
  flex-direction: column;
}

.kpi-value {
  font-size: $font-size-2xl;
  font-weight: 700;
  color: $color-primary;
}

.kpi-label {
  font-size: $font-size-xs;
  color: $color-text-light;
}

.top-terms {
  padding-left: $spacing-xl;
  margin: 0;

  li {
    display: flex;
    justify-content: space-between;
    padding: $spacing-xs 0;
  }
}

.term-count {
  color: $color-text-light;
  font-variant-numeric: tabular-nums;
}

.recent {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: flex;
    flex-direction: column;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $color-border;
  }
}

.recent-meta {
  font-size: $font-size-xs;
  color: $color-text-light;
}
</style>
