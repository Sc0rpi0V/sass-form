<template>
  <section class="subscribers" aria-labelledby="subscribers-title">
    <header class="subscribers-header">
      <div>
        <h2 id="subscribers-title" class="subscribers-title">Abonnés</h2>
        <p class="subscribers-count">
          {{ filtered.length }} affiché(s) sur {{ subscribers.length }} abonné(s)
        </p>
      </div>
      <BaseButton variant="outline" :disabled="subscribers.length === 0" @click="exportSubscribers">
        Exporter en CSV
      </BaseButton>
    </header>

    <div class="filters">
      <BaseInput
        id="subscriber-search"
        v-model="filters.query"
        label="Rechercher"
        placeholder="Nom, prénom ou e-mail"
      />
      <BaseSelect id="subscriber-period" v-model="filters.period" label="Période" :options="PERIODS" />
      <BaseSelect id="subscriber-consent" v-model="filters.consent" label="Consentement" :options="CONSENTS" />
      <BaseButton v-if="hasActiveFilters" variant="secondary" class="filters-reset" @click="resetFilters">
        Réinitialiser
      </BaseButton>
    </div>

    <p v-if="subscribers.length === 0" class="empty-state">
      Aucun abonné pour le moment. Les inscriptions du formulaire « Newsletter » apparaîtront ici.
    </p>
    <p v-else-if="filtered.length === 0" class="empty-state">Aucun abonné ne correspond à ces filtres.</p>

    <div v-else class="table-wrapper">
      <table class="subscribers-table">
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">E-mail</th>
            <th scope="col">Inscription</th>
            <th scope="col">Consentement</th>
            <th scope="col"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="subscriber in filtered" :key="subscriber.id">
            <template v-if="editingId === subscriber.id">
              <td colspan="5">
                <form class="edit-form" @submit.prevent="saveEdit(subscriber.id)">
                  <BaseInput :id="`edit-first-${subscriber.id}`" v-model="draft.firstName" label="Prénom" :error="editErrors.firstName" required />
                  <BaseInput :id="`edit-last-${subscriber.id}`" v-model="draft.lastName" label="Nom" :error="editErrors.lastName" required />
                  <BaseInput :id="`edit-email-${subscriber.id}`" v-model="draft.email" type="email" label="E-mail" :error="editErrors.email" required />
                  <div class="edit-actions">
                    <BaseButton type="submit" variant="primary">Enregistrer</BaseButton>
                    <BaseButton variant="secondary" @click="cancelEdit">Annuler</BaseButton>
                  </div>
                </form>
              </td>
            </template>
            <template v-else>
              <td>{{ subscriber.firstName }} {{ subscriber.lastName }}</td>
              <td class="cell-email">{{ subscriber.email }}</td>
              <td>{{ formatDate(subscriber.submittedAt) }}</td>
              <td>
                <span :class="['badge', hasCompleteConsent(subscriber) ? 'badge-ok' : 'badge-warn']">
                  {{ hasCompleteConsent(subscriber) ? 'Complet' : 'Incomplet' }}
                </span>
              </td>
              <td class="cell-actions">
                <BaseButton variant="outline" @click="startEdit(subscriber)">Modifier</BaseButton>
                <BaseButton variant="danger" @click="pendingDelete = subscriber">Supprimer</BaseButton>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>

    <teleport to="body">
      <div v-if="pendingDelete" class="modal-overlay" @click.self="pendingDelete = null">
        <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="delete-subscriber-title">
          <h2 id="delete-subscriber-title">Supprimer cet abonné ?</h2>
          <p>{{ pendingDelete.email }} ne recevra plus la newsletter. Cette action est définitive.</p>
          <div class="modal-actions">
            <BaseButton variant="secondary" @click="pendingDelete = null">Annuler</BaseButton>
            <BaseButton variant="danger" @click="confirmDelete">Supprimer</BaseButton>
          </div>
        </div>
      </div>
    </teleport>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import BaseButton from '@/components/ui/base/BaseButton.vue';
import BaseInput from '@/components/ui/base/BaseInput.vue';
import BaseSelect from '@/components/ui/base/BaseSelect.vue';
import {
  CONSENTS,
  PERIODS,
  filterSubscribers,
  hasCompleteConsent,
  useNewsletterSubscribers
} from '@/composables/manager/useNewsletterSubscribers';

const { subscribers, updateSubscriber, removeSubscriber, exportSubscribers } = useNewsletterSubscribers();

const filters = reactive({ query: '', period: 'all', consent: 'all' });
const filtered = computed(() => filterSubscribers(subscribers.value, filters));
const hasActiveFilters = computed(() => filters.query !== '' || filters.period !== 'all' || filters.consent !== 'all');
const resetFilters = () => Object.assign(filters, { query: '', period: 'all', consent: 'all' });

const editingId = ref(null);
const draft = reactive({ firstName: '', lastName: '', email: '' });
const editErrors = ref({});
const feedback = ref('');
const pendingDelete = ref(null);

const flash = (message) => {
  feedback.value = message;
  setTimeout(() => { if (feedback.value === message) feedback.value = ''; }, 3000);
};

const startEdit = (subscriber) => {
  editingId.value = subscriber.id;
  editErrors.value = {};
  Object.assign(draft, {
    firstName: subscriber.firstName ?? '',
    lastName: subscriber.lastName ?? '',
    email: subscriber.email ?? ''
  });
};

const cancelEdit = () => {
  editingId.value = null;
  editErrors.value = {};
};

const saveEdit = (id) => {
  const { ok, errors } = updateSubscriber(id, { ...draft });
  editErrors.value = errors;
  if (ok) {
    editingId.value = null;
    flash('Abonné mis à jour.');
  }
};

const confirmDelete = () => {
  removeSubscriber(pendingDelete.value.id);
  pendingDelete.value = null;
  flash('Abonné supprimé.');
};

const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
</script>

<style scoped lang="scss">
@use '@/assets/styles/index' as *;

.subscribers {
  @include card;
  margin-top: $spacing-xl;
}

.subscribers-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: $spacing-lg;
  flex-wrap: wrap;
  margin-bottom: $spacing-lg;
}

.subscribers-title {
  font-size: $font-size-xl;
  font-weight: 600;
  margin: 0;
}

.subscribers-count {
  color: $color-text-light;
  font-size: $font-size-sm;
  margin: $spacing-xs 0 0;
}

.filters {
  display: grid;
  gap: $spacing-md;
  grid-template-columns: 1fr;
  align-items: start;
  margin-bottom: $spacing-lg;

  :deep(.base-input-wrapper),
  :deep(.base-select-wrapper) {
    margin-bottom: 0;
  }

  @include tablet {
    grid-template-columns: 2fr 1fr 1fr auto;
  }
}

.filters-reset {
  align-self: end;
}

.empty-state {
  color: $color-text-light;
  text-align: center;
  padding: $spacing-2xl 0;
}

.table-wrapper {
  overflow-x: auto;
}

.subscribers-table {
  width: 100%;
  border-collapse: collapse;
  font-size: $font-size-sm;

  th {
    text-align: left;
    color: $color-text-light;
    font-weight: 600;
    padding: $spacing-sm $spacing-md;
    border-bottom: 1px solid $color-border;
  }

  td {
    padding: $spacing-md;
    border-bottom: 1px solid $color-border;
    vertical-align: middle;
  }
}

.cell-email {
  word-break: break-all;
}

.cell-actions {
  display: flex;
  gap: $spacing-sm;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.badge {
  display: inline-block;
  padding: 2px $spacing-sm;
  border-radius: 999px;
  font-size: $font-size-xs;
  font-weight: 600;
}

.badge-ok {
  background: #d1fae5;
  color: #065f46;
}

.badge-warn {
  background: #fef3c7;
  color: #92400e;
}

.edit-form {
  display: grid;
  gap: $spacing-md;
  grid-template-columns: 1fr;

  @include tablet {
    grid-template-columns: repeat(3, 1fr);
  }
}

.edit-actions {
  display: flex;
  gap: $spacing-sm;
}

.feedback {
  margin-top: $spacing-md;
  color: $color-success;
  font-weight: 500;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-lg;
  z-index: 2000;
}

.modal-content {
  @include card;
  max-width: 440px;
  width: 100%;

  h2 {
    margin-top: 0;
    font-size: $font-size-xl;
  }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: $spacing-sm;
  margin-top: $spacing-lg;
}
</style>
