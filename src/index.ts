import "dotenv/config";
import axios, { type Method } from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const token = process.env.GHL_PIT_TOKEN;
const baseUrl = process.env.GHL_BASE_URL ?? "https://services.leadconnectorhq.com";

if (!token) {
  throw new Error("Missing GHL_PIT_TOKEN in environment variables.");
}

const server = new McpServer({
  name: "ghl-agency-mcp",
  version: "1.0.0",
});

const confirmSchema = {
  confirm: z.boolean(),
  confirmationText: z.string(),
};

function assertConfirmed(confirm: boolean, confirmationText: string) {
  if (!confirm || confirmationText !== "CONFIRM") {
    throw new Error('Mutation blocked. Set confirm=true and confirmationText="CONFIRM".');
  }
}

async function ghlRequest<T = unknown>(method: Method, path: string, data?: unknown, query?: Record<string, unknown>): Promise<T> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const response = await axios.request<T>({
    method,
    url: `${baseUrl}${cleanPath}`,
    data,
    params: query,
    headers: {
      Authorization: `Bearer ${token}`,
      Version: "2021-07-28",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  return response.data;
}

function ok(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

server.tool(
  "ghl_create_subaccount",
  "Create a new GHL sub-account (location).",
  {
    name: z.string(),
    companyEmail: z.string().email(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
    website: z.string().optional(),
    timezone: z.string().optional(),
    ...confirmSchema,
  },
  async (input) => {
    assertConfirmed(input.confirm, input.confirmationText);
    const payload = { ...input } as Record<string, unknown>;
    delete payload.confirm;
    delete payload.confirmationText;

    const data = await ghlRequest("POST", "/locations/", payload);
    return ok(data);
  },
);

server.tool(
  "ghl_delete_subaccount",
  "Delete a GHL sub-account (location) by locationId.",
  {
    locationId: z.string(),
    ...confirmSchema,
  },
  async (input) => {
    assertConfirmed(input.confirm, input.confirmationText);
    const data = await ghlRequest("DELETE", `/locations/${input.locationId}`);
    return ok(data);
  },
);

server.tool(
  "ghl_add_contact_tags",
  "Add tags to a contact.",
  {
    contactId: z.string(),
    tags: z.array(z.string()).min(1),
    ...confirmSchema,
  },
  async (input) => {
    assertConfirmed(input.confirm, input.confirmationText);
    const data = await ghlRequest("POST", `/contacts/${input.contactId}/tags`, { tags: input.tags });
    return ok(data);
  },
);

server.tool(
  "ghl_remove_contact_tags",
  "Remove tags from a contact.",
  {
    contactId: z.string(),
    tags: z.array(z.string()).min(1),
    ...confirmSchema,
  },
  async (input) => {
    assertConfirmed(input.confirm, input.confirmationText);
    const data = await ghlRequest("DELETE", `/contacts/${input.contactId}/tags`, { tags: input.tags });
    return ok(data);
  },
);

server.tool(
  "ghl_update_contact",
  "Update contact fields by contactId.",
  {
    contactId: z.string(),
    updates: z.record(z.unknown()),
    ...confirmSchema,
  },
  async (input) => {
    assertConfirmed(input.confirm, input.confirmationText);
    const data = await ghlRequest("PUT", `/contacts/${input.contactId}`, input.updates);
    return ok(data);
  },
);

for (const method of ["GET", "POST", "PUT", "DELETE"] as const) {
  const lower = method.toLowerCase();
  const isMutation = method !== "GET";
  server.tool(
    `ghl_${lower}`,
    `Generic ${method} request to GHL API path for maximum flexibility.`,
    {
      path: z.string(),
      query: z.record(z.unknown()).optional(),
      body: z.record(z.unknown()).optional(),
      confirm: z.boolean().optional(),
      confirmationText: z.string().optional(),
    },
    async (input) => {
      if (isMutation) {
        assertConfirmed(input.confirm === true, input.confirmationText ?? "");
      }

      const data = await ghlRequest(method, input.path, input.body, input.query);
      return ok(data);
    },
  );
}

const transport = new StdioServerTransport();
await server.connect(transport);
