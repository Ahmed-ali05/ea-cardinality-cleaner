# Development

The only source file is `scripts/pulisci-diagramma.js`. It runs directly inside EA's JScript engine with `Repository` and `Session` and requires no runtime dependencies. `npm run build` wraps it into `dist/ea-cardinality-cleaner.xml`, an EA reference data file (`t_script`, "Automation Scripts") that creates the four groups (`DIAGRAM`, `CONTEXTLINK`, `CONTEXTELEMENT`, `CONTEXTPACKAGE`) with fixed GUIDs, so a re-import replaces them.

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

## Execution

Save the diagram if it is the open one, and read it again before changing label visibility. Iterate visible instances independently, skip unchanged links, and catch per-link read/update errors so later links are still processed. Model connectors are only read for scope; no connector objects or cardinality values are changed.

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

Bump the version in `package.json` and in the script header and `VERSION` (a test checks they match), merge, then create the tag `vX.Y.Z` (with `git push` or from GitHub's new release page). The Release workflow tests, builds and attaches the XML and the script, creating the release if it does not exist yet. To attach them to an existing tag, run the workflow by hand with that tag; README links use `releases/latest`.

Tests execute the exact standalone source in a mocked EA environment. They cover visibility, hidden links, unchanged geometry/styles, repeated runs, partial failures, save/reload failures, no modal UI or file access, and a larger diagram. They also cover the four scopes, package recursion and partial failures, and an ES3 syntax guard for the JScript source. They do not prove COM behavior or actual EA performance.

For live validation, use a disposable standard database diagram. Verify both cardinalities, line positions, hidden links, a repeated run, and diagnostic output on a locked diagram. Record EA edition, version, and build. Diagram, relationship and package commands and the XML import have been validated in EA; the table (Element group) command still needs a live check.

## References

- [DiagramLink API](https://sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/diagramlinks.html)
- [Repository API](https://www.sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/repository3.html)
- [Script groups](https://sparxsystems.com/enterprise_architect_user_guide/17.2/add-ins___scripting/script_group_properties.html)
