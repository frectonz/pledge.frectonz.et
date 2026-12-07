import { Id } from "@shared/model";
import * as db from "@shared/server/db";
import { createServerFn } from "@tanstack/react-start";

export const listRecommendations = createServerFn({ method: "GET" }).handler(() => db.listRecommendations());

export const deleteRecommendation = createServerFn({ method: "POST" })
  .validator(Id)
  .handler(({ data: id }) => db.deleteRecommendation(id));
