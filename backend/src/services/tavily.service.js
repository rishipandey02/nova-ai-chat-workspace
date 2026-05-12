import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import config from "../config/config.js";

export const tavilyTool = new TavilySearchResults({
  apiKey: config.TAVILY_API_KEY,
  maxResults: 5,
});

