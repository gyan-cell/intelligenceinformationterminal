import type { ClimateServiceHandler } from '../../../../src/generated/server/information-intelligence-terminal/climate/v1/service_server';

import { listClimateAnomalies } from './list-climate-anomalies';

export const climateHandler: ClimateServiceHandler = {
  listClimateAnomalies,
};
