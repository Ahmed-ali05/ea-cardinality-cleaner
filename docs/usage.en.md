<p align="center">
  <img src="images/banner.en.svg" alt="EA Cardinality Cleaner: readable ER diagrams in one click" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml"><b>⬇️ Download</b></a>
  &nbsp;·&nbsp; <a href="#install">Install</a>
  &nbsp;·&nbsp; <a href="#help">Help</a>
  &nbsp;·&nbsp; <a href="../README.md">Italiano</a>
</p>

An Enterprise Architect script that hides relationship names, roles and stereotypes and keeps only the **cardinalities**.

<p align="center">
  <img src="images/before-after.en.svg" alt="Left: an ER diagram with names, roles and stereotypes on every relationship. Right: the same diagram showing only the cardinalities 1, 0..* and 1..*" width="100%">
</p>

## Commands

Right-click → **Specialize → Scripts** → command. What gets cleaned depends on where you right-click:

| Right-click on | Command |
| --- | --- |
| diagram background | **Clean diagram** |
| a relationship | **Clean relationship** |
| one of the selected tables | **Clean table relationships** (every relationship touching a selected table) |
| a package | **Clean package** (sub-packages included) |

Line positions and colors are kept; **Script Output** shows a summary.

**Undo:** Ctrl+Z does not undo scripts. Right-click the same place and pick **Undo … cleaning**: labels return to how they were before the first cleaning, even after closing EA. Works for cleanings made with 0.5 or later.

## Install

Requires Enterprise Architect on Windows, Corporate, Unified or Ultimate edition.

1. Download **[ea-cardinality-cleaner-en.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml)** (English) or [ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml) (Italian).
2. In EA open **Settings → Model → Transfer → Import Reference Data** (before 16: **Configure**).
3. **Import File → Select File** and pick the file.
4. Select **Automation Scripts** and click **Import**.

The commands are in the menus right away. To update or switch language, import the new file: it replaces the old one.

**Manual install:** in the Script Library create Diagram, Link, Element and Package groups, each with a JScript containing [cardinality-cleaner-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/cardinality-cleaner-en.js) and, for undo, one with [undo-cleaning-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/undo-cleaning-en.js).

## Help

- **No Scripts menu?** Check the group's **Group Type** in **Group Properties**, or right-click the script → **Run Script** with the diagram open.
- **Some labels unchanged?** Read **Script Output** and check permissions; reopen the diagram. Custom notations may behave differently.
- **Relationship or table command stops?** The diagram hides all labels at once: run **Clean diagram** first.
- **Undo says "nothing to undo"?** The relationship was cleaned before 0.5, already restored, or its `CardinalityCleaner:…` tagged value was deleted.

<sub>Illustrations, not EA screenshots. · [Technical details](development.md) · [MIT License](../LICENSE)</sub>
