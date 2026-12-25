import { ApiEntityTypeCount } from 'api/api.types';
import { EntityHealthCardsUtil } from './entityHealthCards.util';

const toCount = (severity: string, count: number): ApiEntityTypeCount =>
  ({ entityType: 'Service', severity, count }) as ApiEntityTypeCount;

describe('EntityHealthCardsUtil.toEntityHealthCardDataList', () => {
  it('builds one card per health state, worst first, with percentages of all services', () => {
    const cards = EntityHealthCardsUtil.toEntityHealthCardDataList([
      toCount('Normal', 6),
      toCount('Critical', 1),
      toCount('Warning', 3),
    ]);

    expect(cards.map((c) => [c.severity, c.title, c.count, c.percentage, c.total])).toEqual([
      ['Critical', 'Services with SLO Violations', 1, '10%', 10],
      ['Warning', 'Services with Symptoms', 3, '30%', 10],
      ['Normal', 'Healthy Services', 6, '60%', 10],
    ]);
  });

  it('merges counts of the same state across entity types', () => {
    const cards = EntityHealthCardsUtil.toEntityHealthCardDataList([toCount('Normal', 2), toCount('Normal', 3)]);
    expect(cards).toHaveLength(1);
    expect(cards[0].count).toBe(5);
  });

  it('returns no cards without services', () => {
    expect(EntityHealthCardsUtil.toEntityHealthCardDataList([])).toEqual([]);
  });
});
