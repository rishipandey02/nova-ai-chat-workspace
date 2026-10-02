import { Mistral } from "@mistralai/mistralai";

import config from "../config/config.js";

export class MistralProvider {
  constructor() {
    this.client = new Mistral({
      apiKey: config.MISTRAL_API_KEY,
    });
  }

  async generate({
    model,
    messages,
    temperature = 0.7,
    maxTokens,
  }) {
    return this.client.chat.complete({
      model,
      temperature,
      maxTokens,
      messages,
    });
  }

  async stream({
    model,
    messages,
    temperature = 0.7,
  }) {
    return this.client.chat.stream({
      model,
      temperature,
      messages,
    });
  }

  async embed({
    model,
    inputs,
  }) {
    return this.client.embeddings.create({
      model,
      inputs,
    });
  }
}