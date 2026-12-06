import { applyApiCors } from '../src/server/database.ts';
import { coachRouteHandler } from '../src/server/coachEndpoint.ts';

export default async function handler(req: any, res: any) {
  if (applyApiCors(req, res)) {
    return;
  }
  return coachRouteHandler(req, res);
}
