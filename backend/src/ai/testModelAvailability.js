import "../config/config.js";
import { aiRuntime } from "./aiRuntime.js";

const tests = [
  {
    task: "title",
    prompt: "Reply with exactly: TITLE_OK",
  },
  {
    task: "chat",
    prompt: "Reply with exactly: CHAT_OK",
  },
];

for (const test of tests) {
  console.log(
    `\nTesting task: ${test.task}`,
  );

  try {
    const response =
      await aiRuntime.generate({
        task: test.task,
        temperature: 0,
        maxTokens: 10,
        messages: [
          {
            role: "user",
            content: test.prompt,
          },
        ],
      });

    const content =
      response.choices?.[0]?.message?.content;

    console.log(
      `Model response: ${content}`,
    );
  } catch (error) {
    console.log(
      `AI request failed`,
    );

    console.log({
      code: error.code,
      statusCode: error.statusCode,
      task: error.task,
      provider: error.provider,
      model: error.model,
      retryable: error.retryable,
      message: error.message,
    });
  }
}

console.log(
  "\nModel availability test completed",
);