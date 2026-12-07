import { env } from "cloudflare:workers";
import { RecommendationInput } from "@shared/model";
import { addRecommendation } from "@shared/server/db";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

const passesHumanCheck = async (secret: string, token: string) => {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  const ip = getRequestHeader("cf-connecting-ip");
  if (ip) body.append("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const { success } = (await response.json()) as { success: boolean };

  return success;
};

export const recommend = createServerFn({ method: "POST" })
  .validator(RecommendationInput)
  .handler(async ({ data }) => {
    const passed = await passesHumanCheck(env.TURNSTILE_SECRET ?? "", data.turnstileToken).catch(() => false);
    if (!passed) throw new Error("The human check failed. Please try again.");
    await addRecommendation(data);
  });
