/**
 * Dictionary Assistant LangGraph Template
 */
import { StateGraph } from "@langchain/langgraph";
import { RunnableConfig } from "@langchain/core/runnables";
import { StateAnnotation } from "./state.js";
import { ChatOpenAI } from "@langchain/openai";
import { typedUi } from "@langchain/langgraph-sdk/react-ui/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import type ComponentMap from "./ui.js";
import {
  DICTIONARY_SYSTEM_PROMPT,
  INTENT_DETECTION_PROMPT,
} from "./constants.js";
import { parseDictionaryResponse } from "./util.js";

/**
 * Detect if the user query is a dictionary request and extract the word.
 */
const detectIntent = async (
  model: ChatOpenAI,
  messages: (typeof StateAnnotation.State)["messages"],
) => {
  return await model
    .withStructuredOutput(
      z.object({
        isDictionaryQuery: z.boolean(),
        word: z.string().nullable(),
      }),
    )
    .withConfig({ tags: ["nostream"] })
    .invoke([
      {
        role: "system",
        content: INTENT_DETECTION_PROMPT,
      },
      ...messages,
    ]);
};

/**
 * Handle a dictionary query by fetching and parsing the definition.
 */
const handleDictionaryQuery = async (
  model: ChatOpenAI,
  ui: ReturnType<typeof typedUi<typeof ComponentMap>>,
  word: string | null,
): Promise<typeof StateAnnotation.Update> => {
  // If no word was extracted (null), ask for clarification
  if (!word) {
    const response = {
      id: uuidv4(),
      role: "assistant",
      content:
        "I'd be happy to help with a word definition! Which word would you like me to define?",
    };

    return { messages: [response] };
  }

  // Get dictionary response from the model
  const dictionaryResponse = await model
    .withConfig({ tags: ["nostream"] })
    .invoke([
      { role: "system", content: DICTIONARY_SYSTEM_PROMPT },
      { role: "user", content: `What does "${word}" mean?` },
    ]);

  // Parse the JSON response
  const parsedData = parseDictionaryResponse(
    dictionaryResponse.content as string,
  );

  if (!parsedData) {
    const response = {
      id: uuidv4(),
      role: "assistant",
      content: `Sorry, I couldn't find a definition for "${word}". Please try another word.`,
    };
    return { messages: [response] };
  }

  // Create a formatted response message (keep it brief since UI shows details)
  const response = {
    id: uuidv4(),
    role: "assistant",
    content: `Here's the dictionary entry for "${parsedData.word}":`,
  };

  // Emit UI elements associated with the AI message
  ui.push(
    {
      name: "dictionary",
      props: {
        word: parsedData.word,
        meaning: parsedData.meaning,
        synonyms: parsedData.synonyms,
        antonyms: parsedData.antonyms,
      },
    },
    { message: response },
  );

  return { messages: [response] };
};

/**
 * Handle general queries that are not dictionary-related.
 */
const handleGeneralResponse = async (
  model: ChatOpenAI,
  messages: (typeof StateAnnotation.State)["messages"],
): Promise<typeof StateAnnotation.Update> => {
  const generalResponse = await model.invoke([
    {
      role: "system",
      content:
        "You are a helpful dictionary assistant. Respond to user queries in a friendly way, focusing on your role in providing word definitions, synonyms, and antonyms. Encourage users to ask about specific words.",
    },
    ...messages,
  ]);

  const response = {
    id: uuidv4(),
    role: "assistant",
    content: generalResponse.content,
  };

  return { messages: [response] };
};

/**
 * Define a node, these do the work of the graph and should have most of the logic.
 * Must return a subset of the properties set in StateAnnotation.
 * @param state The current state of the graph.
 * @param config Extra parameters passed into the state graph.
 * @returns Some subset of parameters of the graph state, used to update the state
 * for the edges and nodes executed next.
 */
const callModel = async (
  state: typeof StateAnnotation.State,
  config: RunnableConfig,
): Promise<typeof StateAnnotation.Update> => {
  // Provide the type of the component map to ensure
  // type safety of `ui.push()` calls as well as
  // pushing the messages to the `ui` and sending a custom event as well.
  const ui = typedUi<typeof ComponentMap>(config);

  const model = new ChatOpenAI({ model: "gpt-4o-mini" });

  // First, determine if the user is asking for a dictionary definition
  const intentResponse = await detectIntent(model, state.messages);

  if (intentResponse.isDictionaryQuery) {
    // User is asking for a dictionary definition
    return await handleDictionaryQuery(model, ui, intentResponse.word);
  } else {
    // Not a dictionary query - respond as dictionary assistant
    return await handleGeneralResponse(model, state.messages);
  }
};

/**
 * Routing function: For a conversational bot, we end after each response
 * and wait for the next user input from the frontend.
 */
export const route = (): "__end__" => {
  return "__end__";
};

// Finally, create the graph itself.
const builder = new StateGraph(StateAnnotation)
  // Add the nodes to do the work.
  // Chaining the nodes together in this way
  // updates the types of the StateGraph instance
  // so you have static type checking when it comes time
  // to add the edges.
  .addNode("callModel", callModel)
  // Regular edges mean "always transition to node B after node A is done"
  // The "__start__" and "__end__" nodes are "virtual" nodes that are always present
  // and represent the beginning and end of the builder.
  .addEdge("__start__", "callModel")
  // Conditional edges optionally route to different nodes (or end)
  .addConditionalEdges("callModel", route);

export const graph = builder.compile();

graph.name = "Dictionary Agent";
