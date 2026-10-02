import { getModelConfig } from "./modelRegistry.js";
import { MistralProvider } from "./mistral.provider.js";

class AIRuntime {
  constructor() {
    this.providers = {
      mistral: new MistralProvider(),
    };
  }

  getProvider(providerName) {
    const provider = this.providers[providerName];

    if (!provider) {
      throw new Error(
        `AI provider not registered: ${providerName}`,
      );
    }

    return provider;
  }

  normalizeError(error, {
    task,
    provider,
    model,
  } = {}) {
    const status =
      error?.statusCode ||
      error?.status ||
      error?.response?.status;

    const message =
      error?.body ||
      error?.message ||
      "AI provider request failed";

    if (
      status === 429 ||
      message
        ?.toString()
        .toLowerCase()
        .includes("rate limit")
    ) {
      const normalizedError =
        new Error(
          "AI provider is temporarily rate limited",
        );

      normalizedError.code =
        "AI_RATE_LIMITED";

      normalizedError.statusCode = 429;

      normalizedError.task = task;
      normalizedError.provider = provider;
      normalizedError.model = model;

      normalizedError.retryable = true;

      return normalizedError;
    }

    const normalizedError =
      new Error(
        "AI provider request failed",
      );

    normalizedError.code =
      "AI_PROVIDER_ERROR";

    normalizedError.statusCode =
      status || 500;

    normalizedError.task = task;
    normalizedError.provider = provider;
    normalizedError.model = model;

    normalizedError.retryable =
      status >= 500;

    return normalizedError;
  }

  async generate({
    task,
    messages,
    temperature = 0.7,
    maxTokens,
  }) {
    const modelConfig =
      getModelConfig(task);

    const provider =
      this.getProvider(
        modelConfig.provider,
      );

    try {
      return await provider.generate({
        model: modelConfig.model,
        messages,
        temperature,
        maxTokens,
      });
    } catch (error) {
      throw this.normalizeError(
        error,
        {
          task,
          provider: modelConfig.provider,
          model: modelConfig.model,
        },
      );
    }
  }

  async stream({
    task,
    messages,
    temperature = 0.7,
  }) {
    const modelConfig =
      getModelConfig(task);

    const provider =
      this.getProvider(
        modelConfig.provider,
      );

    try {
      return await provider.stream({
        model: modelConfig.model,
        messages,
        temperature,
      });
    } catch (error) {
      throw this.normalizeError(
        error,
        {
          task,
          provider: modelConfig.provider,
          model: modelConfig.model,
        },
      );
    }
  }

  async embed({
    task = "embedding",
    inputs,
  }) {
    const modelConfig =
      getModelConfig(task);

    const provider =
      this.getProvider(
        modelConfig.provider,
      );

    try {
      return await provider.embed({
        model: modelConfig.model,
        inputs,
      });
    } catch (error) {
      throw this.normalizeError(
        error,
        {
          task,
          provider: modelConfig.provider,
          model: modelConfig.model,
        },
      );
    }
  }
}

export const aiRuntime =
  new AIRuntime();