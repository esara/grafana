// Mirrors the Causely UI's `issues` query and IssueListFragment so cards show the same fields.
export const IssuesSchema = `query issues($filter: IssueFilter, $first: Int, $after: String, $last: Int, $before: String) {
    issues(filter: $filter, first: $first, after: $after, last: $last, before: $before) {
        totalCount
        edges {
            node {
                id
                name
                displayName
                customName
                fromTime
                toTime
                severity
                peakSeverity
                hasActiveDiagnosis
                state
                entityId
                entityType
                entity {
                    id
                    name
                    typeName
                    labels {
                        key
                        value
                    }
                }
                primaryDefect {
                    id
                    name
                    customDefectName
                    fromTime
                    toTime
                    remediated
                    serviceCount
                    activeCount
                    entityId
                    entityType
                    severity
                    entity {
                        id
                        name
                        typeName
                        labels {
                            key
                            value
                        }
                    }
                }
            }
            cursor
        }
    }
}`;

export const IssueCountsSchema = `query issueCounts($filter: IssueFilter) {
    issueCounts(filter: $filter) {
        entityType
        issueName
        severity
        state
        hasActiveDiagnosis
        count
    }
}`;
