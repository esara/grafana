import { ApiEntity, ApiRelatedIssues } from 'api/api.types';
import { ApiSloNodeWithMetaData } from 'utils/slo/slo.util';

export type ServiceCardEntity = ApiEntity & {
  /** Active issues the service is part of: on it, on its workloads, or caused by other services. */
  relatedIssues?: ApiRelatedIssues;
  sloConnections?: ApiSloNodeWithMetaData[];
};
