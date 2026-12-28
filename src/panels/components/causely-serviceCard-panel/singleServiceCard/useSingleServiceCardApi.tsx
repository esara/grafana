import { ApiUtil } from 'api/apiUtil';
import { useState, useEffect, useCallback } from 'react';
import { ApiEntity, ApiEntityRelatedIssues, ApiIssueState, ApiSloEdge, ApiSloNode } from 'api/api.types';
import { QueryEntityRelatedIssues } from 'api/graphql/queries/queryEntityRelatedIssues';
import { QuerySloConnection } from 'api/graphql/queries/querySloConnection';
import { EntityTypeDefs } from 'utils/entityTypeDefs/EntityTypeDefs.singleton';
import { SloUtil } from 'utils/slo/slo.util';
import { ServiceCardEntity } from 'panels/serviceCard/serviceCard.types';
import { QueryEntity } from 'api/graphql/queries/queryEntity';
import { ObjectsUtil } from 'utils/objects/objects.util';
import { ComboboxOption } from '@grafana/ui';

export const useSingleServiceCardApi = (singleServiceData: ComboboxOption<string>) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<ServiceCardEntity | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRelatedIssues = useCallback((entities: ApiEntity[]): Promise<ApiEntityRelatedIssues[]> => {
    const entityIds = entities.map((entity: ApiEntity) => entity.id);

    return QueryEntityRelatedIssues({ entityIds, state: ApiIssueState.Active })
      .then((response) => {
        return response.data?.entityRelatedIssues || [];
      })
      .catch((error) => {
        console.error(`Error fetching entityRelatedIssues: ${error.message}`);
        return []; //Fail Silently
      });
  }, []);

  const fetchSloConnection = useCallback((entities: ApiEntity[]): Promise<ApiSloNode[]> => {
    const sloMetricQuery = SloUtil.toSloAttributeMetricQuery(EntityTypeDefs.getInstance(), true);
    const entityIds = entities.map((entity: ApiEntity) => entity.id);

    return QuerySloConnection({
      filter: {
        metricQuery: sloMetricQuery,
        relatedByFilter: {
          relatedIds: entityIds,
        },
      },
    })
      .then((response) => {
        return response.data?.sloConnection.edges.map((edge: ApiSloEdge) => edge.node) || [];
      })
      .catch((error) => {
        console.error(`Error fetching sloConnection data: ${error.message}`);
        return []; //Fail Silently
      });
  }, []);

  const fetchData = useCallback((): void => {
    setError(null);
    setIsLoading(true);

    QueryEntity({
      entityId: singleServiceData.value,
    })
      .then((response) => {
        const entity: ApiEntity = response.data?.entity;

        if (ObjectsUtil.isUnset(entity)) {
          setData(null);
          return null;
        }

        return Promise.all([fetchRelatedIssues([entity]), fetchSloConnection([entity])]).then(
          ([relatedIssues, sloConnection]) => {
            return { entity, relatedIssues, sloConnection };
          }
        );
      })
      .then((result) => {
        if (!result || !result.entity) {
          setData(null);
          return;
        }

        const { entity, relatedIssues, sloConnection } = result;
        let serviceCardEntity: ServiceCardEntity = { ...entity };

        // Append the active issues related to the entity
        const entityRelatedIssues = relatedIssues.find((ri) => ri.entity.id === entity.id);
        if (entityRelatedIssues) {
          serviceCardEntity.relatedIssues = entityRelatedIssues.relatedIssues;
        }

        // Append sloConnection to entity
        const entitySlos = sloConnection.filter((slo) => slo?.relatedEntity?.id === entity.id);
        if (entitySlos.length > 0) {
          serviceCardEntity.sloConnections = entitySlos.map((slo) => ({
            ...slo,
            metaData: SloUtil.toSloMetaData(slo),
          }));
        }

        setData(serviceCardEntity);
      })
      .catch((error) => {
        const errorMessage = ApiUtil.toErrorMessage(error);
        console.error(`Query Failure "useSingleServiceCardApi": ${JSON.stringify(error)}`);
        setError(errorMessage);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [singleServiceData]);

  useEffect(() => {
    if (ObjectsUtil.isUnset(singleServiceData)) {
      return undefined;
    }

    fetchData();

    // Set up interval to refetch data every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [singleServiceData, fetchData]);

  return { isLoading, data, error };
};
