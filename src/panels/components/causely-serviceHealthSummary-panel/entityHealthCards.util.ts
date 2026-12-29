import { ApiEntityTypeCount } from 'api/api.types';

export type EntityHealthCardData = {
  title: string;
  percentage: string;
  health: string;
  count: number;
  total: number;
};

export class EntityHealthCardsUtil {
  private static calculatePercentage(part: number, total: number): string {
    if (total === 0) {
      return 'Total cannot be zero';
    }

    let percentage = (part / total) * 100;
    return `${percentage % 1 === 0 ? percentage.toFixed(0) : percentage.toFixed(2)}%`;
  }

  private static getHealthSortOrder(health: string): number {
    const healthString = health?.toLowerCase();
    switch (healthString) {
      case 'critical':
        return 0;
      case 'major':
        return 1;
      case 'minor':
        return 2;
      case 'warning':
        return 3;
      case 'normal':
        return 4;
      default:
        return 5;
    }
  }

  private static getTitle(health: string): string {
    switch (health.toLowerCase()) {
      case 'normal':
        return 'Healthy Services';
      case 'warning':
        return 'Services with Symptoms';
      case 'minor':
        return 'Services with Opportunities';
      case 'major':
        return 'Services with SLO At Risk';
      case 'critical':
        return 'Services with SLO Violations';
      default:
        return 'Unknown Health';
    }
  }
  public static toEntityHealthCardDataList(entityTypeCounts: ApiEntityTypeCount[]): EntityHealthCardData[] {
    const totalEntityCount = entityTypeCounts.reduce((total, entityTypeCount) => total + entityTypeCount.count, 0);

    const entityHealthCounts: { [key: string]: number } = (entityTypeCounts ?? []).reduce(
      (map: { [key: string]: number }, entityTypeCount) => {
        if (entityTypeCount.health) {
          map[entityTypeCount.health] = (map[entityTypeCount.health] ?? 0) + entityTypeCount.count;
        }
        return map;
      },
      {}
    );

    return Object.keys(entityHealthCounts)
      .map((health: string) => {
        return {
          health,
          title: EntityHealthCardsUtil.getTitle(health),
          count: entityHealthCounts[health],
          percentage: EntityHealthCardsUtil.calculatePercentage(entityHealthCounts[health], totalEntityCount),
          total: totalEntityCount,
        };
      })
      .sort(
        (a, b) =>
          EntityHealthCardsUtil.getHealthSortOrder(a.health) -
          EntityHealthCardsUtil.getHealthSortOrder(b.health)
      );
  }
}
