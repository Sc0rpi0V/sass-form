import { beforeEach, describe, expect, it } from 'vitest'
import { useVersionManager } from '@/composables/manager/useVersionManager'

describe('useVersionManager', () => {
  beforeEach(() => localStorage.clear())

  it('crée, active et protège la version active', () => {
    const manager = useVersionManager({ storageKey: 'test-versions', defaultTitle: 'CGU' })

    const v1 = manager.addVersion({ version: '1.0', content: 'Première version' })
    const v2 = manager.addVersion({ title: 'CGU 2026', version: '2.0', content: 'Seconde version' })

    expect(v1.title).toBe('CGU')
    expect(manager.versions.value).toHaveLength(2)

    manager.setActiveVersion(v2.id)
    expect(manager.activeVersion.value.id).toBe(v2.id)

    expect(() => manager.deleteVersion(v2.id)).toThrow('Impossible de supprimer la version active.')

    manager.deleteVersion(v1.id)
    expect(manager.versions.value.map(v => v.id)).toEqual([v2.id])

    manager.updateVersion(v2.id, { content: 'Modifiée' })
    expect(manager.getVersionById(v2.id).content).toBe('Modifiée')
  })
})
