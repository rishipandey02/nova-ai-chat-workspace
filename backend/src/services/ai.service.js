// import { ChatMistralAI } from "@langchain/mistralai";
// import config from "../config/config.js";
// import { tavilyTool } from "./tavily.service.js";

// const model = new ChatMistralAI({
//   model: "mistral-medium-latest",
//   apiKey: config.MISTRAL_API_KEY,
// });

// export const generateAIResponse = async (message) => {
//   try {
//     const searchResults = await tavilyTool.invoke(message);
//     const prompt = `You are an AI assistant

// Internet Results: ${searchResults}

// User Question:${message}`;

// const response = await model.invoke(prompt)

// return response.content

//     // const stream = await model.stream(messages);

//     // res.setHeader("Content-Type", "text/plain");
//     // res.setHeader("Transfer-Encoding", "chunked");
//     // let fullResponse = "";

//     for await (const chunk of stream) {
//       console.log(chunk.content);
//       //   const content = chunk.content || "";
//       //   fullResponse += content;
//       res.write(chunk.content);
//     }
//     res.end();
//     // return fullResponse;
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ message: "something went wrong" });
//   }
// };


import { ChatMistralAI } from "@langchain/mistralai";

import config from "../config/config.js";

import { tavilyTool } from "./tavily.service.js";

const model = new ChatMistralAI({
  model: "mistral-medium-latest",

  apiKey: config.MISTRAL_API_KEY,

  temperature: 0.7,
});

export const generateAIResponse =
  async (messages, onChunk) => {
    try {
      // latest user message
      const latestMessage =
        messages[messages.length - 1]
          ?.content || "";

      // tavily search
      const searchResults =
        await tavilyTool.invoke(
          latestMessage
        );

      const prompt = `
You are a helpful AI assistant.

Internet Results:
${searchResults}

Conversation:
${messages
  .map(
    (msg) =>
      `${msg.role}: ${msg.content}`
  )
  .join("\n")}
`;

      // streaming response
      const stream =
        await model.stream(prompt);

      for await (const chunk of stream) {
        const content =
          chunk.content || "";

        onChunk(content);
      }
    } catch (error) {
  console.log(error);

  throw error;
}
  };