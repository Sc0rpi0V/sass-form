import { computed } from 'vue';
import { useSubmissions } from '@/composables/submissions/useSubmissions';

export const PERIODS = [
  { value: 'all', label: 'Toutes les dates' },
  { value: '7', label: '7 derniers jours' },
  { value: '30', label: '30 derniers jours' },
  { value: '365', label: '12 derniers mois' }
];

export const CONSENTS = [
  { value: 'all', label: 'Tous les consentements' },
  { value: 'complete', label: 'Tous les documents acceptés' },
  { value: 'incomplete', label: 'Consentement incomplet' }
];

const LEGAL_KEYS = ['cgu', 'cgv', 'policy'];

/**
 * Consentement complet : chaque document légal proposé lors de l'inscription a été accepté.
 * (Aucun document publié au moment de l'inscription = rien à accepter.)
 */
export const hasCompleteConsent = (subscriber) =>
  LEGAL_KEYS.filter(key => key in subscriber).every(key => subscriber[key] === true);

/**
 * Filtre pur (testable) des abonnés.
 * @param {Array} subscribers
 * @param {{ query?: string, period?: string, consent?: string }} filters
 * @param {Date} now
 */
export function filterSubscribers(subscribers, { query = '', period = 'all', consent = 'all' } = {}, now = new Date()) {
  const q = query.trim().toLowerCase();
  const minDate = period === 'all' ? null : new Date(now.getTime() - Number(period) * 24 * 60 * 60 * 1000);

  return subscribers.filter(subscriber => {
    if (q) {
      const haystack = [subscriber.email, subscriber.firstName, subscriber.lastName].join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (minDate && new Date(subscriber.submittedAt) < minDate) return false;

    if (consent === 'complete' && !hasCompleteConsent(subscriber)) return false;
    if (consent === 'incomplete' && hasCompleteConsent(subscriber)) return false;

    return true;
  });
}

/**
 * Normalise et valide les champs modifiables d'un abonné.
 * @returns {{ data: object, errors: object }}
 */
export function validateSubscriber({ email = '', firstName = '', lastName = '' }, others = []) {
  const data = {
    email: email.trim().toLowerCase(),
    firstName: firstName.trim(),
    lastName: lastName.trim()
  };
  const errors = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Adresse e-mail invalide';
  } else if (others.some(other => other.email?.toLowerCase() === data.email)) {
    errors.email = 'Cette adresse est déjà inscrite';
  }
  if (data.firstName.length < 2) errors.firstName = 'Au moins 2 caractères';
  if (data.lastName.length < 2) errors.lastName = 'Au moins 2 caractères';

  return { data, errors };
}

/**
 * Gestion des abonnés à la newsletter (soumissions du formulaire public).
 */
export function useNewsletterSubscribers() {
  const { submissions, updateSubmission, deleteSubmission, downloadCSV } = useSubmissions();

  const subscribers = computed(() => submissions.value.filter(s => s.formType === 'newsletter'));

  const updateSubscriber = (id, fields) => {
    const others = subscribers.value.filter(s => s.id !== id);
    const { data, errors } = validateSubscriber(fields, others);
    if (Object.keys(errors).length) return { ok: false, errors };

    updateSubmission(id, 'newsletter', data);
    return { ok: true, errors: {} };
  };

  const removeSubscriber = (id) => deleteSubmission(id, 'newsletter');

  const exportSubscribers = () => downloadCSV('newsletter');

  return { subscribers, updateSubscriber, removeSubscriber, exportSubscribers };
}
