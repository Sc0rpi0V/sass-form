<template>
  <div class="view-container">
    <SearchForm @search="handleSearch" />
    <SearchResults :results="searchResults" :is-loading="isLoading" />
  </div>
</template>

<script setup>
import SearchForm from '@/components/forms/public/SearchForm.vue';
import SearchResults from '@/components/forms/public/SearchResults.vue';
import { useSearchApi } from '@/composables/forms/useSearchApi';
import { useSubmissions } from '@/composables/submissions/useSubmissions';

const { searchResults, isLoading, performSearch } = useSearchApi();
const { addSubmission } = useSubmissions();

const handleSearch = async (formData) => {
  await performSearch(formData);

  // Historique des recherches, exploité par le panel admin « Recherche »
  addSubmission('search', {
    search: (formData.search || '').trim(),
    category: formData.category || null,
    resultsCount: searchResults.value.products.length + searchResults.value.articles.length
  });
};
</script>

<style scoped>
.view-container {
  padding: 2rem 0;
}
</style>
