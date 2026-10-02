const MODEL_REGISTRY = Object.freeze({
  chat: {
    provider: "mistral",
    model:
      process.env.MISTRAL_CHAT_MODEL ||
      "mistral-medium-latest",
  },

  title: {
    provider: "mistral",
    model:
      process.env.MISTRAL_TITLE_MODEL ||
      "mistral-small-latest",
  },

  embedding: {
    provider: "mistral",
    model:
      process.env.MISTRAL_EMBEDDING_MODEL ||
      "mistral-embed",
  },

  ragGeneration: {
    provider: "mistral",
    model:
      process.env.MISTRAL_RAG_MODEL ||
      "mistral-medium-latest",
  },
});

export const getModelConfig = (task) => {
  const config = MODEL_REGISTRY[task];

  if (!config) {
    throw new Error(`Unsupported AI task: ${task}`);
  }

  return config;
};

export const getAllModelConfigs = () => ({
  ...MODEL_REGISTRY,
});