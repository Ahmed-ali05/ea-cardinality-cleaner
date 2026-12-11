# Development

The only source file is `scripts/pulisci-diagramma.js`. It runs directly inside EA's JScript engine with `Repository` and `Session` and requires no runtime dependencies. `npm run build` wraps it into `dist/ea-cardinality-cleaner.xml`, an EA reference data file (`t_script`, "Automation Scripts") that creates the four groups (`DIAGRAM`, `CONTEXTLINK`, `CONTEXTELEMENT`, `CONTEXTPACKAGE`) with fixed GUIDs, so a re-import replaces them. Each group holds two scripts: the cleaning script and its undo variant, which is the same source with `var UNDO = true;`.

## Languages

`var LANG = "it";` picks the `TEXT` table used for **Script Output** (`it` or `en`). The build makes one XML per language, `dist/ea-cardinality-cleaner.xml` (Italian) and `dist/ea-cardinality-cleaner-en.xml` (English), with translated group and command names from `COMMANDS` and the same GUIDs, so importing one replaces the other. It also writes the variants for manual install: `annulla-pulizia.js`, `cardinality-cleaner-en.js`, `undo-cleaning-en.js`; `scripts/pulisci-diagramma.js` is the Italian cleaning script. Tests check that each variant differs only in the header and the two switch lines, and that both `TEXT` tables have the same keys and placeholders. To add a language, add a `TEXT` table, names in `COMMANDS`, `LANGUAGES`, `SUFFIX` and `FILES`.

## Visibility

| Mechanism | Handling |
| --- | --- |
| `Diagram.StyleEx`, `SuppConnectorLabels` | Disable when enabled and visible links exist. If the update fails, stop. |
| `DiagramLink.HiddenLabels` / `Style`, `HideLabels` | Disable on visible links that need changing. |
| `DiagramLink.Geometry`, per-label `HDN` | Set `LLB` and `LRB` to `0`; set `LLT`, `LRT`, `LMT`, `LMB`, `IRHS`, and `ILHS` to `1`. |

The parser handles both `LLB=` and `$LLB=` and preserves other geometry fields. Cardinality positions follow [Sparx staff guidance](https://sparxsystems.com/forums/smf/index.php?topic=17431.0). EA does not fully document this serialization; custom notations can behave differently.

## Scope

The same file is pasted into Diagram, Link, Element and Package script groups. `Repository.GetContextItemType()` and `GetContextObject()` pick the scope from the right-clicked item:

| Context | Scope |
| --- | --- |
| `otConnector` (7) | that connector only |
| `otElement` (4) | links whose model connector (`Repository.GetConnectorByID`, read only) has `ClientID` or `SupplierID` among `Diagram.SelectedObjects` plus the context element |
| `otPackage` (5) | every diagram of the package, recursively, each as a whole diagram |
| `otDiagram` (8) | that diagram, even when closed (Project Browser) |
| other or unreadable | the open diagram |

`Diagram.SelectedConnector` is not used: EA exposes at most one selected connector, and the Link group context already names it. A partial scope never lifts `SuppConnectorLabels`, because that would reveal labels outside it; it reports and skips instead. Only the open diagram is saved before and reloaded after cleaning.

## Undo

EA has no undo for automation changes, so cleaning keeps its own backup. Before changing a diagram link, the script writes a connector tagged value `CardinalityCleaner:<DiagramID>` (one per diagram, since visibility is per diagram link) with a short text: `v1;S=…;L=…;H=…;LLB=…;…;ILHS=…`.

| Field | Meaning |
| --- | --- |
| `S` | `1` if the diagram had `SuppConnectorLabels=1` before cleaning |
| `L` | original `DiagramLink.HiddenLabels` |
| `H` | original `HideLabels` style value, `~` if absent |
| label names | original `HDN` value of that label, empty if the segment had no `HDN`, `~` if the segment was absent |

An existing backup is never overwritten, so undo returns to the state before the first cleaning; only `S=1` is added to it when a later whole-diagram cleaning lifts a suppression. A link whose backup cannot be written is skipped, and `SuppConnectorLabels` is lifted only when at least one backup records it. Values are URI-encoded and stay far below the 255-character tagged value limit.

Undo (`UNDO = true`) uses the same scopes, includes hidden links, and restores only the `HDN` flags, `HideLabels` and `HiddenLabels`: positions and other geometry fields changed after cleaning are kept. The tag is deleted after a successful `Update()` and kept if it fails. `SuppConnectorLabels=1` is restored only for whole-diagram scopes (diagram or package); a partial undo logs how to restore it.

## Execution

Save the diagram if it is the open one, and read it again before changing label visibility. Iterate visible instances independently, skip unchanged links, and catch per-link read/update errors so later links are still processed. Model connectors are read for scope and get only the backup tagged value; connector properties and cardinality values are not changed.

Reload the diagram once after attempted changes, including failed writes that may leave modified COM objects in memory. A no-op run does not issue `Update()` or reload. Do not change global UI settings.

`Session.Output` is the only feedback channel. It reports counts and at most five error details; logging failure does not abort cleanup. The script does not call `Session.Input`, `Session.Prompt`, or `ActiveXObject`.

## README images

The SVG illustrations in `docs/images/` are drawn by `tools/build-readme-images.cjs` (`npm run images`). They are drawings, not EA screenshots: edit the generator and rerun it instead of editing the SVG files.

## Checks

Node.js 22 or later is required only for development. There are no third-party dependencies.

```sh
npm run check
npm test
npm run build
```

## Release

Bump the version in `package.json` and in the script header and `VERSION` (a test checks they match), merge, then create the tag `vX.Y.Z` (with `git push` or from GitHub's new release page). The Release workflow tests, builds and attaches both XML files and the script variants, creating the release if it does not exist yet. To attach them to an existing tag, run the workflow by hand with that tag; README links use `releases/latest`.

Tests execute the exact standalone source in a mocked EA environment. They cover visibility, hidden links, unchanged geometry/styles, repeated runs, partial failures, save/reload failures, no modal UI or file access, and a larger diagram. They also cover the four scopes, package recursion and partial failures, undo (exact restore, oldest backup kept, per-diagram backups, partial undo, failed backup or restore), and an ES3 syntax guard for the JScript source. They do not prove COM behavior or actual EA performance.

For live validation, use a disposable standard database diagram. Verify both cardinalities, line positions, hidden links, a repeated run, and diagnostic output on a locked diagram. Record EA edition, version, and build. The diagram, relationship and package commands and the XML import have been tried in EA; the table command and undo still need live validation, including that EA keeps the connector tagged value and that `Collection.DeleteAt` removes it.

## References

- [DiagramLink API](https://sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/diagramlinks.html)
- [Repository API](https://www.sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/repository3.html)
- [Script groups](https://sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/script_group_properties.html)
