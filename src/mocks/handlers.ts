import { http as rest } from "msw";
import type { Ticket } from "../types";

let tickets: Ticket[] = [];

const generateId = () => Math.random().toString(36).slice(2);

const isTest = typeof import.meta.env.VITEST !== "undefined";
const delay = () =>
  new Promise((res) => setTimeout(res, isTest ? 10 : 300 + Math.random() * 500));

const getPath = (arg: { request: Request } | Request): string => {
  const req = "request" in arg ? arg.request : arg;
  return new URL(req.url).pathname;
};
const pathMatches =
  (pathname: string) => (arg: { request: Request } | Request) =>
    getPath(arg) === pathname;
const pathMatchAssign = (arg: { request: Request } | Request) =>
  /\/tickets\/[^/]+\/assign$/.test(getPath(arg));
const pathMatchResolve = (arg: { request: Request } | Request) =>
  /\/tickets\/[^/]+\/resolve$/.test(getPath(arg));

export const handlers = [
  rest.get(pathMatches("/tickets"), async () => {
    await delay();
    return new Response(JSON.stringify(tickets), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),

  rest.post(pathMatches("/tickets"), async ({ request }) => {
    await delay();
    const { title, description, priority } = (await request.json()) as Ticket;

    const ticket: Ticket = {
      id: generateId(),
      title,
      description,
      priority,
      status: "Open",
      createdAt: Date.now(),
    };

    tickets.push(ticket);
    return new Response(JSON.stringify(ticket), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  }),

  rest.post(pathMatchAssign, async ({ request }) => {
    await delay();

    if (Math.random() < 0.1) {
      return new Response(
        JSON.stringify({ message: "Failed to assign ticket" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    const id = new URL(request.url).pathname.split("/")[2];
    const { agentId } = (await request.json()) as { agentId: string };

    const ticket = tickets.find((t) => t.id === id);
    if (!ticket || ticket.status !== "Open") {
      return new Response(
        JSON.stringify({ message: "Ticket not available for assignment" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    ticket.status = "Assigned";
    ticket.assignee = agentId;

    return new Response(JSON.stringify(ticket), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),

  rest.post(pathMatchResolve, async ({ request }) => {
    await delay();

    const id = new URL(request.url).pathname.split("/")[2];
    const ticket = tickets.find((t) => t.id === id);

    if (!ticket || ticket.status !== "Assigned") {
      return new Response(
        JSON.stringify({ message: "Ticket not available for resolution" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    ticket.status = "Resolved";
    return new Response(JSON.stringify(ticket), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
];

export const resetTickets = () => {
  tickets = [];
};
