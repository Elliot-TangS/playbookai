/**
 * Mock challenge content for different template types.
 * Used when the node doesn't have inline MissionChallenge data.
 *
 * Maps from node.templateId → MissionChallenge content.
 * Future: AI generates these per-node; for now we fall back to these samples.
 */

import type { MissionChallenge } from "@/types/mission-content";

export const MOCK_CHALLENGES: Record<string, MissionChallenge> = {
  "sort-master": {
    type: "sequence_order",
    instruction: "Arrange the following steps in the correct order for this process.",
    correctOrder: [
      { id: "s1", label: "Define the problem and gather requirements" },
      { id: "s2", label: "Design the solution architecture" },
      { id: "s3", label: "Implement the core logic" },
      { id: "s4", label: "Write tests and validate" },
      { id: "s5", label: "Deploy and monitor" },
    ],
    shuffledOrder: [
      { id: "s3", label: "Implement the core logic" },
      { id: "s5", label: "Deploy and monitor" },
      { id: "s1", label: "Define the problem and gather requirements" },
      { id: "s4", label: "Write tests and validate" },
      { id: "s2", label: "Design the solution architecture" },
    ],
  },

  "quick-answer": {
    type: "multiple_choice",
    prompt: "Which of the following best describes the primary purpose of this concept?",
    options: [
      "It provides a structure for organizing related data",
      "It controls the flow of execution in a program",
      "It manages memory allocation automatically",
      "It handles network communication between services",
    ],
    correctIndex: 0,
    explanation: "This concept is fundamentally about providing a structure for organizing related data, making it easier to work with complex information.",
    wrongReason: "You may have confused the concept with execution flow or memory management — those are related but different responsibilities.",
  },

  "fill-blank": {
    type: "true_false",
    statements: [
      { id: "tf1", text: "Variables declared with 'const' can be reassigned.", isTrue: false, explanation: "'const' creates a constant binding — the reference cannot be changed after initialization." },
      { id: "tf2", text: "A function can return multiple values using an array or object.", isTrue: true, explanation: "While functions return a single value, you can wrap multiple values in an array or object to effectively return several pieces of data." },
      { id: "tf3", text: "Null and undefined are the same thing in JavaScript.", isTrue: false, explanation: "null is an intentional absence of value, while undefined means a variable has been declared but not assigned a value." },
    ],
  },

  "classify-master": {
    type: "classification_sort",
    instruction: "Sort these programming concepts into the correct category.",
    categories: [
      { id: "cat-oop", label: "Object-Oriented" },
      { id: "cat-fp", label: "Functional" },
      { id: "cat-both", label: "Both Paradigms" },
    ],
    items: [
      { id: "ci-1", label: "Inheritance", correctCategoryId: "cat-oop" },
      { id: "ci-2", label: "Pure Functions", correctCategoryId: "cat-fp" },
      { id: "ci-3", label: "Encapsulation", correctCategoryId: "cat-oop" },
      { id: "ci-4", label: "Higher-Order Functions", correctCategoryId: "cat-fp" },
      { id: "ci-5", label: "Polymorphism", correctCategoryId: "cat-both" },
      { id: "ci-6", label: "Recursion", correctCategoryId: "cat-both" },
    ],
  },

  "case-detective": {
    type: "case_detective",
    caseTitle: "The Memory Leak Incident",
    caseBriefing: "A production Node.js API server has been consuming increasing memory over 72 hours, eventually crashing with OOM errors. The team suspects a memory leak but cannot reproduce it locally. Your task: investigate the clues, reason through the evidence, and identify the root cause.",
    clues: [
      { id: "clue-1", label: "Heap snapshot comparison", detail: "Retained size of 'EventEmitter' objects grew from 2MB to 180MB over 72 hours. Most listeners are anonymous functions.", isRelevant: true },
      { id: "clue-2", label: "Recent deploy diff", detail: "Last deploy added a WebSocket reconnection handler that calls `.on('data', ...)` without removing previous listeners.", isRelevant: true },
      { id: "clue-3", label: "Database connection pool", detail: "Connection pool stays at 10 connections. No growth detected.", isRelevant: false },
      { id: "clue-4", label: "GC log analysis", detail: "Garbage collection runs frequently but freed memory decreases over time — objects are not being collected.", isRelevant: true },
      { id: "clue-5", label: "CPU profiling", detail: "CPU usage is normal at 15-25%. No hot functions detected.", isRelevant: false },
      { id: "clue-6", label: "MaxListeners warning", detail: "Console shows 'MaxListenersExceededWarning: Possible EventEmitter memory leak detected' every 5 minutes.", isRelevant: true },
    ],
    reasoningSteps: [
      {
        id: "step-1",
        prompt: "Based on the heap snapshot, what type of object is growing uncontrollably?",
        options: ["Database connections", "EventEmitter listeners", "HTTP request objects", "File descriptors"],
        correctIndex: 1,
        explanation: "The heap snapshot clearly shows EventEmitter objects growing from 2MB to 180MB, with most listeners being anonymous functions.",
      },
      {
        id: "step-2",
        prompt: "What code change most likely caused the leak?",
        options: [
          "A new database query without connection pooling",
          "A WebSocket handler that adds listeners without cleanup",
          "A missing try-catch in the API middleware",
          "A synchronous file read blocking the event loop",
        ],
        correctIndex: 1,
        explanation: "The deploy diff shows a WebSocket reconnection handler calling .on('data', ...) without removing previous listeners — each reconnection adds a new listener without removing the old one.",
      },
    ],
    finalDiagnosis: {
      prompt: "What is the root cause of the memory leak?",
      options: [
        "Database connection pool exhaustion",
        "Unbounded event listener accumulation from WebSocket reconnections",
        "Synchronous I/O blocking garbage collection",
        "HTTP keep-alive connections not being closed",
      ],
      correctIndex: 1,
      explanation: "The root cause is unbounded event listener accumulation. Each WebSocket reconnection adds new .on('data') listeners without removing previous ones, causing anonymous function references to accumulate and prevent garbage collection. The fix: call .removeAllListeners() before re-attaching, or use .once() for one-time handlers.",
    },
  },

  "scenario-choice": {
    type: "error_detection",
    instruction: "Find the bugs in this code. There are errors that will cause incorrect behavior.",
    codeBlock: `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i <= items.length; i++) {
    total += items[i].price;
  }
  return total;
}

function applyDiscount(price, discount) {
  return price - price * discount / 100;
}

function processOrder(order) {
  const total = calculateTotal(order.items);
  const finalPrice = applyDiscount(total, order.discount);
  console.log("Order total: " + finalPrice);
  return finalPrice;
}`,
    language: "javascript",
    errors: [
      { id: "e1", lineNumber: 3, description: "Off-by-one error: using <= causes array index out of bounds on the last iteration", fix: "Change i <= items.length to i < items.length" },
      { id: "e2", lineNumber: 4, description: "No null check — if items[i] is undefined (from the off-by-one), accessing .price throws TypeError", fix: "Add a guard: if (!items[i]) continue;" },
    ],
    totalSpots: 18,
  },

  "boss-battle": {
    type: "boss_mixed",
    bossTitle: "Final Synthesis Challenge",
    phases: [
      {
        id: "boss-p1",
        label: "Recall",
        challenge: {
          type: "true_false",
          statements: [
            { id: "bp1-tf1", text: "An API gateway handles routing, authentication, and rate limiting for microservices.", isTrue: true, explanation: "API gateways are the entry point that handles cross-cutting concerns like auth, routing, and rate limiting." },
            { id: "bp1-tf2", text: "REST APIs are always stateful.", isTrue: false, explanation: "REST is designed to be stateless — each request contains all the information needed to process it." },
          ],
        },
      },
      {
        id: "boss-p2",
        label: "Apply",
        challenge: {
          type: "sequence_order",
          instruction: "Order the steps for deploying a new microservice to production.",
          correctOrder: [
            { id: "bp2-s1", label: "Write and review code changes" },
            { id: "bp2-s2", label: "Run automated tests in CI" },
            { id: "bp2-s3", label: "Deploy to staging environment" },
            { id: "bp2-s4", label: "Run integration and smoke tests" },
            { id: "bp2-s5", label: "Deploy to production with canary release" },
            { id: "bp2-s6", label: "Monitor metrics and error rates" },
          ],
          shuffledOrder: [
            { id: "bp2-s4", label: "Run integration and smoke tests" },
            { id: "bp2-s1", label: "Write and review code changes" },
            { id: "bp2-s6", label: "Monitor metrics and error rates" },
            { id: "bp2-s3", label: "Deploy to staging environment" },
            { id: "bp2-s5", label: "Deploy to production with canary release" },
            { id: "bp2-s2", label: "Run automated tests in CI" },
          ],
        },
      },
      {
        id: "boss-p3",
        label: "Synthesize",
        challenge: {
          type: "multiple_choice",
          prompt: "A team discovers their microservice has 10x higher latency after deploying a new feature. The CPU is normal, but the database connection pool is exhausted. What is the most likely root cause?",
          options: [
            "The new feature added synchronous file I/O blocking the event loop",
            "The new feature introduces N+1 queries that overwhelm the connection pool",
            "The server ran out of memory due to a large JSON payload",
            "The load balancer is misconfigured to send traffic to one instance",
          ],
          correctIndex: 1,
          explanation: "N+1 queries are the most common cause of connection pool exhaustion in new features. Each request spawns multiple sub-queries, consuming connections faster than they can be returned. The fix is to use batch queries or eager loading.",
          wrongReason: "File I/O would show high CPU, memory issues would show OOM, and load balancer issues would show uneven traffic — but the symptom is specifically connection pool exhaustion with normal CPU.",
        },
      },
    ],
  },

  "review-variant": {
    type: "true_false",
    statements: [
      { id: "rv1", text: "REST APIs must always return JSON.", isTrue: false, explanation: "REST is format-agnostic — APIs can return XML, HTML, plain text, or any other format. JSON is popular but not required." },
      { id: "rv2", text: "HTTP PUT is idempotent.", isTrue: true, explanation: "PUT is idempotent: sending the same PUT request multiple times produces the same result. This is by design in the HTTP specification." },
      { id: "rv3", text: "A 201 status code means the request was successful but no content is returned.", isTrue: false, explanation: "201 means 'Created' — a new resource was successfully created. 204 is 'No Content'." },
      { id: "rv4", text: "GraphQL can reduce over-fetching compared to REST.", isTrue: true, explanation: "GraphQL lets clients specify exactly which fields they need, avoiding the over-fetching problem common in REST endpoints that return fixed data structures." },
    ],
  },
};

/**
 * Get a MissionChallenge for a node.
 * Priority: node has inline challenge > fallback to template mock.
 */
export function getChallengeForTemplate(templateId: string | undefined): MissionChallenge | null {
  if (!templateId) return null;
  return MOCK_CHALLENGES[templateId] ?? null;
}
