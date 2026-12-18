import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
/** One JSON answer from the model, read as a stream so long answers are not cut off by request time limits. */
export async function resumeJson(instructions: string, input: string): Promise<unknown> {
  try {
    const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input: `Return JSON only.\n${input}`, text: { format: { type: "json_object" } }, max_output_tokens: 10000 });
    let text = "", completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      if (event.type === "response.completed") completed = true;
    }
    if (!completed || !text) throw new Error("No suggestion was returned. Your resume has not changed.");
    return JSON.parse(text);
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("Resume AI request failed", { code: e.code, ids: e.ids });
      throw new Error(e.httpStatus === 402 ? "AI credits are unavailable. Your resume is unchanged; continue editing manually." : "AI could not complete this request. Your resume is unchanged; you can continue manually.");
    }
    throw e;
  }
}
