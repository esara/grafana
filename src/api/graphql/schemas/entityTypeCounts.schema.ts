export const EntityTypeCountsSchema = `query entityTypeCounts($entityFilter: EntityFilter) {
    entityTypeCounts(entityFilter: $entityFilter){
        entityType
        health
        count
    }
}`;
