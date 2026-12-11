<p align="center">
  <img src="images/banner.en.svg" alt="EA Cardinality Cleaner: readable ER diagrams in one click" width="100%">
</p>

Hide table relationship labels in Enterprise Architect while keeping cardinalities visible.

<p align="center">
  <img src="images/before-after.en.svg" alt="Left: an ER diagram with names, roles and stereotypes on every relationship. Right: the same diagram showing only the cardinalities 1, 0..* and 1..*" width="100%">
</p>

<sub>Illustrations, not Enterprise Architect screenshots.</sub>

**[Download the installer file](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)** · [Italiano](../README.md)

## Requirements

Enterprise Architect on **Windows**, **Corporate, Unified, or Ultimate** edition. The script uses **JScript** and needs no additional installation.

## Commands

One file provides four commands. What gets cleaned depends on where you right-click:

| Right-click on | Command | Cleans |
| --- | --- | --- |
| diagram background | **Pulisci diagramma** | every visible relationship in the diagram |
| a relationship | **Pulisci relazione** | only that relationship |
| one of the selected tables | **Pulisci relazioni tabelle** | relationships attached to at least one selected table |
| a package in the Project Browser | **Pulisci pacchetto** | every diagram in the package and its sub-packages |

The menu is always **Specialize → Scripts → command name**. Cardinalities, line positions and colors are kept, with no confirmation dialogs. **Script Output** shows the summary and the scope, in Italian.

EA lets you select only one relationship at a time: to clean several, select the tables they connect (Ctrl+click or drag a box) and right-click one of them.

## Install

1. Download **[ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)**.
2. In EA open **Settings → Model → Transfer → Import Reference Data** (**Configure** instead of **Settings** before version 16).
3. On the **Import File** tab click **Select File** and pick the downloaded file.
4. Select **Automation Scripts** and click **Import**.

The four `Cardinality Cleaner - …` groups appear in **Specialize → Tools → Script Library**, already configured, and the commands are in the menus.

**Update:** import the new version's file the same way; it replaces the existing scripts. Every **Script Output** line shows the installed version. With the **Shared File** tab and a file in a shared folder, EA re-imports it automatically when it changes.

If you created the `Tables` group by hand for 0.3, delete it after importing so the command does not appear twice.

**Manual install:** download [pulisci-diagramma.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js), create one JScript per group (Diagram, Link, Element, Package) in the Script Library, and paste the whole file into each.

## Help

- **Scripts missing?** In the Script Library, right-click the group → **Group Properties → Group Type: Diagram**. You can also right-click the script → **Run Script**, with the diagram open.
- **Some labels unchanged?** Check **Script Output** and editing permissions. Individual failures are skipped. If global label suppression cannot be disabled, cleaning stops because cardinalities would remain hidden.
- **Text still visible?** Reopen the diagram. Custom notations and shape scripts may render labels differently.

The script saves the diagram before modifying label visibility. Cardinality values are unchanged. There is no automatic undo.

Automated tests use simulated EA. Whole-diagram cleaning has been used in Enterprise Architect; the relationship, table and package commands still need a live check.

[Technical details](development.md) · [MIT license](../LICENSE)
