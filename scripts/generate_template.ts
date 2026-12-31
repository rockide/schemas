import fs from "node:fs/promises";
import path from "node:path/posix";
import { compareParts, FormatVersionRange, type Parts } from "./format_version_range";
import { readJson } from "./utils";

type TemplateFile = {
	$schema: string;
	kind: string;
	templates: TemplateDefinition[];
};

const pathType = ["key", "value"] as const;
type PathType = (typeof pathType)[number];
type TemplateDefinition = {
	kind?: string;
	label: string;
	path: string;
	pathType: PathType;
	body: unknown;
};

type Node = Record<string, unknown>;

const FORMAT_VERSION_KEY = "{{.format_version}}";
const DEST = "dist/templates/templates.json";
const VERSION_REGEX = /^(\d+)\.(\d+)(?:\.(\d+))?$/;

const isKindExists = async (kind: string) => fs.exists(path.join("schema", "bedrock", kind));
const isNode = (value: unknown): value is Node =>
	value !== null && typeof value === "object" && !Array.isArray(value);
const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const collectVersions = (node: unknown, out: Parts[]) => {
	if (!isNode(node)) {
		return;
	}
	const range = node["x-format-version"];
	for (const annotation of typeof range === "string" ? [range] : asArray(range)) {
		out.push(FormatVersionRange.parse(annotation as string).min);
	}
	for (const value of [
		node.const,
		node.default,
		...asArray(node.enum),
		...asArray(node.examples),
	]) {
		// exclude beta, only valid version: major.minor.(patch)?
		const match = typeof value === "string" ? value.match(VERSION_REGEX) : null;
		if (match) {
			out.push([Number(match[1]), Number(match[2]), Number(match[3] ?? 0)]);
		}
	}
	for (const key of ["oneOf", "anyOf", "allOf"]) {
		for (const sub of asArray(node[key])) {
			collectVersions(sub, out);
		}
	}
};

const getFileVersions = async (filepath: string, result: Parts[], visited: Set<string>) => {
	if (visited.has(filepath)) {
		return;
	}
	visited.add(filepath);

	const json = await readJson<Node>(filepath);
	if (isNode(json.properties)) {
		collectVersions(json.properties.format_version, result);
	}
	const refs = [json.$ref];
	for (const item of asArray(json.allOf)) {
		if (!isNode(item)) {
			continue;
		}
		refs.push(item.$ref);
		if (isNode(item.if) && isNode(item.if.properties)) {
			collectVersions(item.if.properties.format_version, result);
		}
		if (isNode(item.then)) {
			refs.push(item.then.$ref);
		}
	}
	for (const ref of refs) {
		if (typeof ref === "string" && !ref.includes("#")) {
			await getFileVersions(path.join(path.dirname(filepath), ref), result, visited);
		}
	}
};

const versions = new Map<string, string>();
const resolveFormatVersion = async (kind: string) => {
	let result = versions.get(kind);
	if (!result) {
		const filepath = path.join("schema", "bedrock", kind, "_index.json");
		if (!(await Bun.file(filepath).exists())) {
			return;
		}
		const out: Parts[] = [];
		await getFileVersions(filepath, out, new Set());
		const version = out.sort(compareParts).at(-1)!;
		if (version) {
			result = version.join(".");
			versions.set(kind, result);
		}
	}
	return result;
};

async function compileTemplate(filepath: string): Promise<TemplateDefinition[]> {
	const json = await readJson<TemplateFile>(filepath);
	const templates: TemplateDefinition[] = [];

	for (const definition of json.templates) {
		const kind = definition.kind ?? json.kind;
		if (!kind || !(await isKindExists(kind))) {
			throw new Error(`Template kind ${kind} does not exist in schema/bedrock`);
		}

		let text = JSON.stringify(definition);
		if (text.includes(FORMAT_VERSION_KEY)) {
			const formatVersion = await resolveFormatVersion(kind);
			if (!formatVersion) {
				throw new Error(`No format version found for kind ${kind}`);
			}
			text = text.replaceAll(FORMAT_VERSION_KEY, formatVersion);
		}

		const template = JSON.parse(text) as TemplateDefinition;
		template.kind = kind;
		if (!pathType.includes(template.pathType)) {
			throw new Error(`Invalid pathType "${template.pathType}" in template "${template.label}"`);
		}

		templates.push(template);
	}

	return templates;
}

async function main() {
	const templates: TemplateDefinition[] = [];
	// Sorted so the output is identical on every OS.
	const filepaths = (await Array.fromAsync(new Bun.Glob("templates/*/*.json").scan()))
		.map((filepath) => filepath.replaceAll("\\", "/"))
		.sort();
	for (const filepath of filepaths) {
		try {
			templates.push(...(await compileTemplate(filepath)));
		} catch (e) {
			console.error(`Error compiling template file ${filepath}:\n`, e);
			process.exit(1);
		}
	}
	await Bun.write(DEST, JSON.stringify(templates, null, "\t") + "\n");
}

await main();
