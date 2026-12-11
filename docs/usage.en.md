<p align="center">
  <img src="images/banner.en.svg" alt="EA Cardinality Cleaner: readable ER diagrams in one click" width="100%">
</p>

Hide table relationship labels in Enterprise Architect while keeping cardinalities visible.

<p align="center">
  <img src="images/before-after.en.svg" alt="Left: an ER diagram with names, roles and stereotypes on every relationship. Right: the same diagram showing only the cardinalities 1, 0..* and 1..*" width="100%">
</p>

<sub>Illustrations, not Enterprise Architect screenshots.</sub>

**[Download the installer file](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml)** (English commands and messages) · [Italiano](../README.md)

## Requirements

Enterprise Architect on **Windows**, **Corporate, Unified, or Ultimate** edition. The script uses **JScript** and needs no additional installation.

## Commands

One file provides four commands. What gets cleaned depends on where you right-click:

| Right-click on | Command | Cleans |
| --- | --- | --- |
| diagram background | **Clean diagram** | every visible relationship in the diagram |
| a relationship | **Clean relationship** | only that relationship |
| one of the selected tables | **Clean table relationships** | relationships attached to at least one selected table |
| a package in the Project Browser | **Clean package** | every diagram in the package and its sub-packages |

The menu is always **Specialize → Scripts → command name**. Cardinalities, line positions and colors are kept, with no confirmation dialogs. **Script Output** shows the summary and the scope. These are the names of the English install file; the Italian one uses Italian names (`Pulisci diagramma`, …) and messages.

EA lets you select only one relationship at a time: to clean several, select the tables they connect (Ctrl+click or drag a box) and right-click one of them.

## Undo

Ctrl+Z does not undo changes made by a script. Each group therefore also has an undo command: **Undo diagram cleaning**, **Undo relationship cleaning**, **Undo table cleaning** and **Undo package cleaning**. Right-click the same place you cleaned and pick it: the labels come back as they were before the first cleaning, while lines or labels you moved afterwards keep their new position. You can also undo part of a cleaning, for example one relationship of a cleaned diagram.

Before changing a relationship, the script stores its original label settings in a tagged value of the relationship named `CardinalityCleaner:<diagram id>`; undo deletes it. Only cleanings made with 0.5 or later can be undone.

## Install

1. Download **[ea-cardinality-cleaner-en.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml)** for English, or [ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml) for Italian.
2. In EA open **Settings → Model → Transfer → Import Reference Data** (**Configure** instead of **Settings** before version 16).
3. On the **Import File** tab click **Select File** and pick the downloaded file.
4. Select **Automation Scripts** and click **Import**.

The four `Cardinality Cleaner - …` groups appear in **Specialize → Tools → Script Library**, already configured, each with its cleaning and undo command, and the commands are in the menus.

**Update or switch language:** import the new version's file, or the other language's, the same way; it replaces the existing scripts without duplicates. Cleanings made in one language can be undone from the other. Every **Script Output** line shows the installed version. With the **Shared File** tab and a file in a shared folder, EA re-imports it automatically when it changes.

If you created the `Tables` group by hand for 0.3, delete it after importing so the command does not appear twice.

**Manual install:** download [cardinality-cleaner-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/cardinality-cleaner-en.js), create one JScript per group (Diagram, Link, Element, Package) in the Script Library, and paste the whole file into each. For undo, add a second JScript to each group with [undo-cleaning-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/undo-cleaning-en.js). The Italian files are `pulisci-diagramma.js` and `annulla-pulizia.js`.

## Help

- **Scripts missing?** In the Script Library, right-click the group → **Group Properties → Group Type: Diagram**. You can also right-click the script → **Run Script**, with the diagram open.
- **Some labels unchanged?** Check **Script Output** and editing permissions. Individual failures are skipped. If global label suppression cannot be disabled, cleaning stops because cardinalities would remain hidden.
- **Text still visible?** Reopen the diagram. Custom notations and shape scripts may render labels differently.

- **Undo says "nothing to undo"?** That relationship has no stored settings: it was cleaned before 0.5, already restored, or the tagged value was deleted.

The script saves the diagram before modifying label visibility. Cardinality values are unchanged.

Automated tests use simulated EA. The diagram, relationship and package commands and the XML install have been tried in Enterprise Architect; the table command and undo still need a live check.

[Technical details](development.md) · [MIT license](../LICENSE)
