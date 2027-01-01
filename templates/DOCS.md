## Templates

Provide JSON templates in golang template format.

## Fields

| **Field**  | **Description**                                           |
| :--------- | :-------------------------------------------------------- |
| `label`    | Completion label                                          |
| `path`     | JSON path, star pattern; empty for the document root      |
| `pathType` | `key` or `value` type, for JSON path                      |
| `body`     | Template body, an object or an array                      |
| `kind`     | Optional sub-kind override, defaults to the file's `kind` |

## Syntaxes

| **Syntax**                        | **Description**                                                                                      |
| :-------------------------------- | :--------------------------------------------------------------------------------------------------- |
| `{{.format_version}}`             | Latest format version of the kind, resolved at generation time                                       |
| `{{.namespace}}`                  | Project namespace                                                                                    |
| `{{.namespace_dir}}`              | Project namespace for directories, the first `_` becomes `/` (e.g `foo_bar_baz` gives `foo/bar_baz`) |
| `{{.filename}}`                   | Current filename up to the first dot                                                                 |
| `{{.filepath}}`                   | Current filepath relative to the kind's directory, without extension (e.g `foo_bar/feature`)         |
| `"${<number>}"`                   | Cursor position without quotes                                                                       |
| `"${<number>:<boolean\|number>}"` | Cursor position for boolean and number (e.g `"${1:true}"`)                                           |
| `"$<number>": null`               | Cursor position                                                                                      |

## Example

```json
{
	"$schema": "../schema.json",
	"kind": "server/animation",
	"templates": [
		{
			"label": "New Animations",
			"path": "",
			"pathType": "value",
			"body": {
				"format_version": "{{.format_version}}",
				"animations": {
					"$0": null
				}
			}
		},
		{
			"label": "New Animation",
			"path": "animations/*",
			"pathType": "key",
			"body": {
				"animation.${1:{{.namespace}}}.${2:{{.filename}}}.${3}": {
					"$0": null
				}
			}
		}
	]
}
```
