// Mirrors the Causely UI's `entityRelatedIssues` query and IssueRelatedFragment.
const issueFields = `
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
                }
                primaryDefect {
                    id
                    name
                    customDefectName
                    fromTime
                    toTime
                    remediated
                    serviceCount
                    entityId
                    entityType
                    severity
                }`;

export const EntityRelatedIssuesSchema = `query entityRelatedIssues($entityIds: [String!]!, $startTime: Time, $endTime: Time, $state: IssueState) {
    entityRelatedIssues(entityIds: $entityIds, startTime: $startTime, endTime: $endTime, state: $state) {
        entity {
            id
            name
            typeName
        }
        relatedIssues {
            directIssues {${issueFields}
            }
            aggregatingIssues {${issueFields}
            }
            impactingIssues {${issueFields}
            }
        }
    }
}`;
