import { beforeEach, describe, expect, it } from 'vitest'
import {
  filterSubscribers,
  hasCompleteConsent,
  useNewsletterSubscribers,
  validateSubscriber
} from '@/composables/manager/useNewsletterSubscribers'
import { useSubmissions } from '@/composables/submissions/useSubmissions'

const NOW = new Date('2026-12-29T12:00:00Z')
const daysAgo = (n) => new Date(NOW.getTime() - n * 86400000).toISOString()

const subscribers = [
  { id: 'a', email: 'camille@example.com', firstName: 'Camille', lastName: 'Martin', submittedAt: daysAgo(2), cgu: true, policy: true },
  { id: 'b', email: 'leo@example.com', firstName: 'Léo', lastName: 'Durand', submittedAt: daysAgo(20), cgu: true, policy: false },
  { id: 'c', email: 'ines@example.org', firstName: 'Inès', lastName: 'Petit', submittedAt: daysAgo(200) }
]

describe('filterSubscribers', () => {
  it('renvoie tout sans filtre', () => {
    expect(filterSubscribers(subscribers, {}, NOW)).toHaveLength(3)
  })

  it('cherche dans le nom, le prénom et l’e-mail sans tenir compte de la casse', () => {
    expect(filterSubscribers(subscribers, { query: 'MARTIN' }, NOW).map(s => s.id)).toEqual(['a'])
    expect(filterSubscribers(subscribers, { query: 'léo' }, NOW).map(s => s.id)).toEqual(['b'])
    expect(filterSubscribers(subscribers, { query: '.org' }, NOW).map(s => s.id)).toEqual(['c'])
  })

  it('filtre par période', () => {
    expect(filterSubscribers(subscribers, { period: '7' }, NOW).map(s => s.id)).toEqual(['a'])
    expect(filterSubscribers(subscribers, { period: '30' }, NOW).map(s => s.id)).toEqual(['a', 'b'])
  })

  it('filtre par consentement', () => {
    expect(filterSubscribers(subscribers, { consent: 'complete' }, NOW).map(s => s.id)).toEqual(['a', 'c'])
    expect(filterSubscribers(subscribers, { consent: 'incomplete' }, NOW).map(s => s.id)).toEqual(['b'])
  })

  it('combine les filtres', () => {
    expect(filterSubscribers(subscribers, { query: 'example.com', period: '30', consent: 'incomplete' }, NOW).map(s => s.id)).toEqual(['b'])
  })
})

describe('hasCompleteConsent', () => {
  it('exige que tous les documents proposés soient acceptés', () => {
    expect(hasCompleteConsent(subscribers[0])).toBe(true)
    expect(hasCompleteConsent(subscribers[1])).toBe(false)
  })

  it('considère complet un abonné à qui aucun document n’a été proposé', () => {
    expect(hasCompleteConsent(subscribers[2])).toBe(true)
  })
})

describe('validateSubscriber', () => {
  it('normalise les champs', () => {
    const { data, errors } = validateSubscriber({ email: '  Jean@Example.COM ', firstName: ' Jean ', lastName: 'Dupont' })
    expect(errors).toEqual({})
    expect(data).toEqual({ email: 'jean@example.com', firstName: 'Jean', lastName: 'Dupont' })
  })

  it('refuse un e-mail invalide, des noms trop courts et un doublon', () => {
    expect(validateSubscriber({ email: 'pas-un-mail', firstName: 'J', lastName: 'D' }).errors)
      .toEqual({ email: 'Adresse e-mail invalide', firstName: 'Au moins 2 caractères', lastName: 'Au moins 2 caractères' })
    expect(validateSubscriber({ email: 'LEO@example.com', firstName: 'Léo', lastName: 'Durand' }, subscribers).errors.email)
      .toBe('Cette adresse est déjà inscrite')
  })
})

describe('useNewsletterSubscribers', () => {
  beforeEach(() => localStorage.clear())

  it('modifie et supprime un abonné enregistré', () => {
    const { addSubmission } = useSubmissions()
    const first = addSubmission('newsletter', { email: 'a@example.com', firstName: 'Anne', lastName: 'Roux' })
    addSubmission('newsletter', { email: 'b@example.com', firstName: 'Bruno', lastName: 'Blanc' })
    addSubmission('contact', { email: 'c@example.com', message: 'hors newsletter' })

    const { subscribers: list, updateSubscriber, removeSubscriber } = useNewsletterSubscribers()
    expect(list.value).toHaveLength(2)

    expect(updateSubscriber(first.id, { email: 'b@example.com', firstName: 'Anne', lastName: 'Roux' }).ok).toBe(false)

    const result = updateSubscriber(first.id, { email: 'anne@example.com', firstName: 'Anne', lastName: 'Roux-Martin' })
    expect(result.ok).toBe(true)
    expect(list.value.find(s => s.id === first.id)).toMatchObject({ email: 'anne@example.com', lastName: 'Roux-Martin' })

    removeSubscriber(first.id)
    expect(list.value.map(s => s.email)).toEqual(['b@example.com'])
    expect(useSubmissions().getByType('contact')).toHaveLength(1)
  })
})
