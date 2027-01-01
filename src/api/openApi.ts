import { get, isObject } from 'lodash-es';
import { basePath } from '@/utils/basePath';

/** The parts of an OpenAPI schema we read, including the extensions ASF adds. References are already resolved. */
export interface OpenApiSchema {
  'additionalProperties'?: OpenApiSchema;
  'default'?: unknown;
  'format'?: string;
  'items'?: OpenApiSchema;
  'properties'?: Record<string, OpenApiSchema>;
  'type'?: string | string[];
  'uniqueItems'?: boolean;
  'x-definition'?: Record<string, number>;
  'x-key-type'?: string;
  'x-security-critical'?: boolean;
  'x-valid-values'?: number[];
}

interface Content {
  content: { 'application/json': { schema: OpenApiSchema } };
}

interface Operation {
  requestBody: Content;
  responses: Record<string, Content>;
}

interface OpenApiDocument {
  paths: Record<string, Record<string, Operation> | undefined>;
}

// Replaces every {"$ref": "#/components/..."} with the object it points to
function dereference(document: OpenApiDocument) {
  const resolved = new WeakSet();

  function resolve(tree: Record<string, unknown>) {
    if (resolved.has(tree)) return; // Schemas can contain themselves
    resolved.add(tree);

    for (const key of Object.keys(tree)) {
      const reference = (tree[key] as { $ref?: unknown } | null)?.$ref;
      if (typeof reference === 'string') tree[key] = get(document, reference.slice('#/'.length).split('/'));
      if (isObject(tree[key])) resolve(tree[key] as Record<string, unknown>);
    }
  }

  resolve(document as unknown as Record<string, unknown>);
  return document;
}

async function loadDocument() {
  const response = await fetch(`${basePath}swagger/ASF/swagger.json`);
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  return dereference(await response.json());
}

let documentRequest: Promise<OpenApiDocument> | undefined;

// Keeps the request instead of its result, so simultaneous calls share a single download
function getDocument() {
  documentRequest ??= loadDocument()
    .catch((error) => {
      documentRequest = undefined; // Allows another try, ASF may have been restarting
      throw error;
    });

  return documentRequest;
}

// ASF may inline a schema where it's used or reference it from components, depending on the version and the usage,
// so schemas must always be looked up through the operation that uses them and never by component name
async function getOperation(path: string, method: string) {
  const operation = (await getDocument()).paths[path]?.[method];
  if (!operation) throw new Error(`No ${method.toUpperCase()} ${path} operation in OpenAPI document`);
  return operation;
}

export async function getRequestBody(path: string) {
  return (await getOperation(path, 'post')).requestBody.content['application/json'].schema;
}

export async function getResponseBody(path: string) {
  return (await getOperation(path, 'get')).responses['200']?.content['application/json'].schema;
}
