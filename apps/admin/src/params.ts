import { Id } from "@shared/model";
import { notFound } from "@tanstack/react-router";

export const idParams = {
  parse: (params: { id: string }) => {
    const id = Id.safeParse(params.id);
    if (!id.success) throw notFound();

    return { id: id.data };
  },
};
