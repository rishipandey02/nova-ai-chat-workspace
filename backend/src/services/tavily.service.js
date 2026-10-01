import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import config from "../config/config.js";

export const tavilyTool = new TavilySearchResults({
  apiKey: config.TAVILY_API_KEY,
  maxResults: 5,
});

export const testTavily = async () => {
  try {
    const result = await tavilyTool.invoke(
      "What is artificial intelligence?"
    );

    console.log("TAVILY TEST SUCCESS");
    console.log(result);

    return result;
  } catch (error) {
    console.error("TAVILY TEST FAILED");
    console.error("message:", error?.message);
    console.error("status:", error?.status);
    console.error("response:", error?.response);
    console.error("cause:", error?.cause);

    throw error;
  }
};