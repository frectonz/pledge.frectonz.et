import { CharityInput, Id } from "@shared/model";
import * as db from "@shared/server/db";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { found } from "./found";

export const listCharities = createServerFn({ method: "GET" }).handler(() => db.listCharities());

export const getCharity = createServerFn({ method: "GET" })
  .validator(Id)
  .handler(async ({ data: id }) => ({
    charity: found(await db.getCharity(id)),
    donations: await db.listDonationsTo(id),
  }));

export const createCharity = createServerFn({ method: "POST" })
  .validator(CharityInput)
  .handler(({ data }) => db.createCharity(data));

export const updateCharity = createServerFn({ method: "POST" })
  .validator(z.object({ id: Id, input: CharityInput }))
  .handler(({ data }) => db.updateCharity(data.id, data.input));
