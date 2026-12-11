# EA Cardinality Cleaner

Hide table relationship labels in Enterprise Architect while keeping cardinalities visible.

**[Download the script](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js)** · [Italiano](../README.md)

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

1. Open **Specialize → Tools → Script Library**.
2. Create the groups you need, each with this type and **JScript** script:

   | Group | Group Type | Script |
   | --- | --- | --- |
   | `Tables` | **Diagram** | Pulisci diagramma |
   | `Relationships` | **Link** | Pulisci relazione |
   | `Selected tables` | **Element** | Pulisci relazioni tabelle |
   | `Packages` | **Package** | Pulisci pacchetto |

3. Paste **the whole downloaded file** into each script, replacing the template, and save. It is the same file for all four.

The first group covers everyday use; the others are optional. To update, paste the new version into each script: every **Script Output** line shows the installed version.

## Help

- **Scripts missing?** In the Script Library, right-click the group → **Group Properties → Group Type: Diagram**. You can also right-click the script → **Run Script**, with the diagram open.
- **Some labels unchanged?** Check **Script Output** and editing permissions. Individual failures are skipped. If global label suppression cannot be disabled, cleaning stops because cardinalities would remain hidden.
- **Text still visible?** Reopen the diagram. Custom notations and shape scripts may render labels differently.

The script saves the diagram before modifying label visibility. Cardinality values are unchanged. There is no automatic undo.

Automated tests use simulated EA. Whole-diagram cleaning has been used in Enterprise Architect; the relationship, table and package commands still need a live check.

[Technical details](development.md) · [MIT license](../LICENSE)
