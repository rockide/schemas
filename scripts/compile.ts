import path from "path/posix";
import { bundleSchema } from "./bundler";

const PACK_PREFIXES = {
	bp: ["behavior_pack/", "*BP/", "BP_*/", "*bp/", "bp_*/"],
	rp: ["resource_pack/", "*RP/", "RP_*/", "*rp/", "rp_*/"],
	sp: ["skin_pack/"],
};

const BP_ENTRIES: JsonValidationEntry[] = [
	{
		fileMatch: "functions/tick.{json,jsonc,json5}",
		url: "./schema/bedrock/server/functions/tick.json",
	},
	{
		fileMatch: "sounds/sound_definitions.{json,jsonc,json5}",
		url: "./schema/bedrock/server/sound_definitions/_index.json",
	},
	{
		fileMatch: "manifest.{json,jsonc,json5}",
		url: "./schema/bedrock/shared/manifest/_index.json",
	},
	{
		fileMatch: "animation_controllers/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/animation_controller/_index.json",
	},
	{
		fileMatch: "animations/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/animation/_index.json",
	},
	{
		fileMatch: "shapes/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/voxel/_index.json",
	},
	{
		fileMatch: "dimensions/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/dimension/_index.json",
	},
	{
		fileMatch: "dialogue/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/dialogue/_index.json",
	},
	{
		fileMatch: "aim_assist/categories/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/aim_assist_categories/_index.json",
	},
	{
		fileMatch: "aim_assist/presets/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/aim_assist/_index.json",
	},
	{
		fileMatch: "loot_tables/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/loot_table/_index.json",
	},
	{
		fileMatch: "trading/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/trading/_index.json",
	},
	{
		fileMatch: "recipes/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/recipe/_index.json",
	},
	{
		fileMatch: "item_catalog/crafting_item_catalog.{json,jsonc,json5}",
		url: "./schema/bedrock/server/crafting_item_catalog/_index.json",
	},
	{
		fileMatch: "items/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/item/_index.json",
	},
	{
		fileMatch: "biomes/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/biome/_index.json",
	},
	{
		fileMatch: "blocks/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/block/_index.json",
	},
	{
		fileMatch: "cameras/presets/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/camera/_index.json",
	},
	{
		fileMatch: "cameras/lists/**/*.json",
		url: "./schema/bedrock/server/camera_list/_index.json",
	},
	{
		fileMatch: "cameras/splines/**/*.json",
		url: "./schema/bedrock/server/camera_spline/_index.json",
	},
	{
		fileMatch: "feature_rules/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/feature_rule/_index.json",
	},
	{
		fileMatch: "features/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/features/_index.json",
	},
	{
		fileMatch: "spawn_rules/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/spawn_rule/_index.json",
	},
	{
		fileMatch: "worldgen/structure_sets/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/worldgen/structure_set/_index.json",
	},
	{
		fileMatch: "worldgen/template_pools/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/worldgen/template_pool/_index.json",
	},
	{
		fileMatch: "worldgen/processors/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/worldgen/processor_list/_index.json",
	},
	{
		fileMatch: "worldgen/structures/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/worldgen/jigsaw_structure/_index.json",
	},
	{
		fileMatch: "poi/blocks/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/poi/block/_index.json",
	},
	{
		fileMatch: "poi/tags/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/poi/tag/_index.json",
	},
	{
		fileMatch: "worldgen/metadata/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/worldgen/structure_metadata/_index.json",
	},
	{
		fileMatch: "shifts.{json,jsonc,json5}",
		url: "./schema/bedrock/server/shifts/_index.json",
	},
	{
		fileMatch: "entities/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/server/entity/_index.json",
	},
];

const RP_ENTRIES: JsonValidationEntry[] = [
	{
		fileMatch: "splashes.{json,jsonc,json5}",
		url: "./schema/bedrock/client/splashes/_index.json",
	},
	{
		fileMatch: "ui/_ui_defs.{json,jsonc,json5}",
		url: "./schema/bedrock/client/ui/ui_defs.json",
	},
	{
		fileMatch: "ui/_global_variables.{json,jsonc,json5}",
		url: "./schema/bedrock/client/ui/global_variables.json",
	},
	{
		fileMatch: [
			"ui/**/*.{json,jsonc,json5}",
			"!ui/_ui_defs.{json,jsonc,json5}",
			"!ui/_global_variables.{json,jsonc,json5}",
		],
		url: "./schema/bedrock/client/ui/_index.json",
	},
	{
		fileMatch: "font/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/font_metadata/_index.json",
	},
	{
		fileMatch: "manifest.{json,jsonc,json5}",
		url: "./schema/bedrock/shared/manifest/_index.json",
	},
	{
		fileMatch: "animation_controllers/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/animation_controller/_index.json",
	},
	{
		fileMatch: "animations/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/animation/_index.json",
	},
	{
		fileMatch: "atmospherics/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/atmospheric/_index.json",
	},
	{
		fileMatch: "atomic_client_entities/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/atomic_client_entity/_index.json",
	},
	{
		fileMatch: "attachables/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/attachable/_index.json",
	},
	{
		fileMatch: "biomes/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/biome/_index.json",
	},
	{
		fileMatch: "cubemaps/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/cubemap/_index.json",
	},
	{
		fileMatch: "entity/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/entity/_index.json",
	},
	{
		fileMatch: "biomes_client.{json,jsonc,json5}",
		url: "./schema/bedrock/client/biomes_client/_index.json",
	},
	{
		fileMatch: "block_culling/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/block_culling/_index.json",
	},
	{
		fileMatch: "blocks.{json,jsonc,json5}",
		url: "./schema/bedrock/client/blocks/_index.json",
	},
	{
		fileMatch: "color_grading/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/color_grading/_index.json",
	},
	{
		fileMatch: "shadows/global.{json,jsonc,json5}",
		url: "./schema/bedrock/client/shadows/_index.json",
	},
	{
		fileMatch: "textures/flipbook_textures.{json,jsonc,json5}",
		url: "./schema/bedrock/client/flipbook_textures/_index.json",
	},
	{
		fileMatch: "models/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/geometry/_index.json",
	},
	{
		fileMatch: "fogs/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/fog/_index.json",
	},
	{
		fileMatch: "items/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/item/_index.json",
	},
	{
		fileMatch: "textures/item_texture.{json,jsonc,json5}",
		url: "./schema/bedrock/client/item_texture/_index.json",
	},
	{
		fileMatch: "texts/languages.{json,jsonc,json5}",
		url: "./schema/bedrock/client/languages/_index.json",
	},
	{
		fileMatch: "lighting/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/lighting/_index.json",
	},
	{
		fileMatch: "local_lighting/local_lighting.{json,jsonc,json5}",
		url: "./schema/bedrock/client/local_lighting/_index.json",
	},
	{
		fileMatch: "materials/*.material",
		url: "./schema/bedrock/client/material/_index.json",
	},
	{
		fileMatch: "sounds/music_definitions.{json,jsonc,json5}",
		url: "./schema/bedrock/client/music_definitions/_index.json",
	},
	{
		fileMatch: "particles/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/particle/_index.json",
	},
	{
		fileMatch: "pbr/global.{json,jsonc,json5}",
		url: "./schema/bedrock/client/pbr/_index.json",
	},
	{
		fileMatch: "point_lights/global.{json,jsonc,json5}",
		url: "./schema/bedrock/client/point_lights/_index.json",
	},
	{
		fileMatch: "render_controllers/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/render_controller/_index.json",
	},
	{
		fileMatch: "sounds/sound_definitions.{json,jsonc,json5}",
		url: "./schema/bedrock/client/sound_definitions/_index.json",
	},
	{
		fileMatch: "sounds.{json,jsonc,json5}",
		url: "./schema/bedrock/client/sounds/_index.json",
	},
	{
		fileMatch: "textures/terrain_texture.{json,jsonc,json5}",
		url: "./schema/bedrock/client/terrain_texture/_index.json",
	},
	{
		fileMatch: "textures/texture_list.{json,jsonc,json5}",
		url: "./schema/bedrock/client/texture_list/_index.json",
	},
	{
		fileMatch: "textures/**/*.texture_set.{json,jsonc,json5}",
		url: "./schema/bedrock/client/texture_set/_index.json",
	},
	{
		fileMatch: "water/**/*.{json,jsonc,json5}",
		url: "./schema/bedrock/client/water/_index.json",
	},
];

const SP_ENTRIES: JsonValidationEntry[] = [
	{
		fileMatch: "skins.{json,jsonc,json5}",
		url: "./schema/bedrock/client/skins/_index.json",
	},
];

function mapFileMatch(type: keyof typeof PACK_PREFIXES, entry: JsonValidationEntry) {
	const prefixes = PACK_PREFIXES[type];
	const fileMatches = Array.isArray(entry.fileMatch) ? entry.fileMatch : [entry.fileMatch];
	entry.fileMatch = fileMatches.flatMap((fileMatch) => {
		const matches = prefixes.map((prefix) => {
			if (fileMatch.startsWith("!")) {
				return "!" + path.join(prefix, fileMatch.slice(1));
			}
			return path.join(prefix, fileMatch);
		});
		if (type === "rp" && !fileMatch.startsWith("manifest.")) {
			matches.push(
				...prefixes.map((prefix) => {
					if (fileMatch.startsWith("!")) {
						return "!" + path.join(prefix, "subpacks/*", fileMatch.slice(1));
					}
					return path.join(prefix, "subpacks/*", fileMatch);
				}),
			);
		}
		return matches;
	});
	return entry;
}

async function main() {
	const result: JsonValidationEntry[] = [];
	for (const entry of BP_ENTRIES) {
		result.push(mapFileMatch("bp", entry));
	}
	for (const entry of RP_ENTRIES) {
		result.push(mapFileMatch("rp", entry));
	}
	for (const entry of SP_ENTRIES) {
		result.push(mapFileMatch("sp", entry));
	}
	result.sort((a, b) => {
		const aMatch = Array.isArray(a.fileMatch) ? a.fileMatch[0] : a.fileMatch;
		const bMatch = Array.isArray(b.fileMatch) ? b.fileMatch[0] : b.fileMatch;
		return aMatch.localeCompare(bMatch);
	});
	const pkg: Package = await Bun.file("package.json").json();
	const filepaths = new Map<string, string>();
	for (const entry of result) {
		if (filepaths.has(entry.url)) {
			entry.url = filepaths.get(entry.url)!;
			continue;
		}
		const schema = await bundleSchema(entry.url);
		const dest = "./" + path.join("dist", Bun.hash(entry.url).toString(36) + ".json");
		await Bun.write(dest, JSON.stringify(schema));
		filepaths.set(entry.url, dest);
		entry.url = dest;
	}
	pkg.contributes.jsonValidation = result;
	await Bun.write("package.json", JSON.stringify(pkg, null, "\t") + "\n");
}

await main();

type JsonValidationEntry = {
	fileMatch: string | string[];
	url: string;
};

type Package = {
	contributes: {
		jsonValidation: JsonValidationEntry[];
	};
};
