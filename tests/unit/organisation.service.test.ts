import { describe, expect, it, vi } from 'vitest';
import { OrganisationService } from '../../apps/api/src/organisation/organisation.service';

function createDatabaseMock(query: ReturnType<typeof vi.fn>) {
  return {
    getDataSource: () => ({ query }),
  } as never;
}

describe('OrganisationService', () => {
  it('lists only organisations belonging to the tenant', async () => {
    const query = vi.fn().mockResolvedValue([
      { id: '2fb73c5f-0db8-4abf-a835-11b7eb7c91ac', legal_name: 'Example Ltd' },
    ]);
    const service = new OrganisationService(createDatabaseMock(query));

    await service.list('a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111');

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE tenant_id = $1'),
      ['a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111'],
    );
  });

  it('creates an organisation only within the supplied tenant', async () => {
    const query = vi.fn().mockResolvedValue([
      {
        id: '2fb73c5f-0db8-4abf-a835-11b7eb7c91ac',
        tenant_id: 'a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111',
        legal_name: 'Example Ltd',
      },
    ]);
    const service = new OrganisationService(createDatabaseMock(query));

    await service.create('a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111', {
      legalName: 'Example Ltd',
      jurisdiction: 'India',
    });

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO legal_entities'),
      [
        'a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111',
        'Example Ltd',
        'India',
        null,
      ],
    );
  });

  it('rejects an organisation from another tenant', async () => {
    const query = vi.fn().mockResolvedValue([]);
    const service = new OrganisationService(createDatabaseMock(query));

    await expect(
      service.get(
        'a3b7db33-6f0f-4d13-9a9a-6c5d25aeb111',
        '2fb73c5f-0db8-4abf-a835-11b7eb7c91ac',
      ),
    ).rejects.toBeDefined();
  });
});
