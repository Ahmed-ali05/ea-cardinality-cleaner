// EA Cardinality Cleaner 0.5.0
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Ahmed Ali
// Standalone EA JScript. Paste this same file into each script group you want to use:
//   Diagram group  -> right-click the diagram background: the whole diagram
//   Link group     -> right-click a relationship: only that relationship
//   Element group  -> right-click one of the selected tables: their relationships
//   Package group  -> right-click a package: every diagram in it and its sub-packages
// The scope comes from what was right-clicked. No dialogs or local files.
// Undo: before changing a relationship, the original label settings are kept in a tagged value
// of its connector (one per diagram). The "Annulla pulizia" commands are this same file with
// UNDO = true (npm run build writes it to dist/annulla-pulizia.js); they restore those settings.
// Messages: LANG picks the Script Output language ("it" or "en"); the build makes one variant per language.

(function()
{
    var UNDO = false;
    var LANG = "it";
    var VERSION = "0.5.0";
    var LABELS = ["LLB", "LRB", "LLT", "LRT", "LMT", "LMB", "IRHS", "ILHS"];
    var FLAGS = ["0", "0", "1", "1", "1", "1", "1", "1"];
    var OT_ELEMENT = 4, OT_PACKAGE = 5, OT_CONNECTOR = 7, OT_DIAGRAM = 8;
    var BACKUP_TAG = "CardinalityCleaner:";

    var TEXT = {
        it: {
            noConnector: "connettore {0} non trovato",
            backupUnreadable: "copia delle etichette originali non leggibile",
            backupNotSaved: "copia delle etichette originali non salvata: {0}",
            suppressedPartial: "{0}: le etichette sono nascoste in tutto il diagramma. Esegui prima la pulizia " +
                "dell'intero diagramma. Nessuna etichetta modificata.",
            link: "{0}, relazione {1}: {2}",
            diagramLocked: "Diagramma non aggiornabile: {0}",
            backupFailed: "{0}: impossibile salvare le etichette originali. Nessuna etichetta modificata.",
            partialUndo: "{0}: le etichette erano nascoste in tutto il diagramma. Per nasconderle di nuovo " +
                "usa Annulla pulizia diagramma.",
            diagramSetting: "{0}, impostazione generale del diagramma: {1}",
            missingDiagram: "Il diagramma {0} non e' disponibile. Nessuna etichetta modificata.",
            readLink: "{0}, lettura relazione {1}: {2}",
            refresh: "{0}, aggiornamento vista: {1}",
            packageDiagram: "Pacchetto {0}, diagramma {1}: {2}",
            subPackage: "Pacchetto {0}, sotto-pacchetto {1}: {2}",
            summaryClean: "Ambito: {0}. Aggiornate: {1}; gia' corrette: {2}; errori: {3}.",
            summaryUndo: "Ambito: {0}. Ripristinate: {1}; senza pulizia da annullare: {2}; errori: {3}.",
            details: " Mostrati i primi {0} dettagli.",
            emptyPackage: "Nessun diagramma nel pacchetto {0}.",
            scopePackage: "pacchetto {0} ({1} diagrammi)",
            scopeDiagram: "tutto il diagramma",
            scopeLink: "relazione selezionata",
            scopeTable: "relazioni della tabella selezionata",
            scopeTables: "relazioni delle {0} tabelle selezionate",
            noDiagram: "Apri un diagramma e riesegui il comando.",
            unreadable: "Nessuna relazione leggibile. Errori: {0}.",
            nothingToUndo: "Nessuna relazione da ripristinare ({0}).",
            nothingToClean: "Nessuna relazione visibile da pulire ({0}).",
            stoppedUndo: "Annullamento interrotto: {0}",
            stoppedClean: "Pulizia interrotta: {0}"
        },
        en: {
            noConnector: "connector {0} not found",
            backupUnreadable: "copy of the original labels unreadable",
            backupNotSaved: "copy of the original labels not saved: {0}",
            suppressedPartial: "{0}: labels are hidden for the whole diagram. Clean the whole diagram first. " +
                "No labels changed.",
            link: "{0}, relationship {1}: {2}",
            diagramLocked: "Diagram cannot be updated: {0}",
            backupFailed: "{0}: the original labels could not be saved. No labels changed.",
            partialUndo: "{0}: labels were hidden for the whole diagram. To hide them again, " +
                "use Undo diagram cleaning.",
            diagramSetting: "{0}, diagram-wide setting: {1}",
            missingDiagram: "Diagram {0} is not available. No labels changed.",
            readLink: "{0}, reading relationship {1}: {2}",
            refresh: "{0}, refreshing the view: {1}",
            packageDiagram: "Package {0}, diagram {1}: {2}",
            subPackage: "Package {0}, sub-package {1}: {2}",
            summaryClean: "Scope: {0}. Updated: {1}; already clean: {2}; errors: {3}.",
            summaryUndo: "Scope: {0}. Restored: {1}; nothing to undo: {2}; errors: {3}.",
            details: " Showing the first {0} details.",
            emptyPackage: "No diagrams in package {0}.",
            scopePackage: "package {0} ({1} diagrams)",
            scopeDiagram: "whole diagram",
            scopeLink: "selected relationship",
            scopeTable: "relationships of the selected table",
            scopeTables: "relationships of the {0} selected tables",
            noDiagram: "Open a diagram and run the command again.",
            unreadable: "No readable relationships. Errors: {0}.",
            nothingToUndo: "No relationships to restore ({0}).",
            nothingToClean: "No visible relationships to clean ({0}).",
            stoppedUndo: "Undo stopped: {0}",
            stoppedClean: "Cleaning stopped: {0}"
        }
    };

    // msg("link", name, 2, detail): the message in LANG with {0}, {1}... filled in.
    function msg(key)
    {
        var args = arguments;
        return (TEXT[LANG] || TEXT.it)[key].replace(/\{(\d)\}/g, function(match, n) { return String(args[Number(n) + 1]); });
    }

    var totals = { updated: 0, unchanged: 0, errors: 0, details: 0, diagrams: 0 };

    function log(message)
    {
        try { Session.Output("[Cardinality Cleaner " + VERSION + "] " + message); }
        catch (ignored) {} // Logging must not prevent the remaining updates.
    }

    function report(message)
    {
        totals.errors++;
        if (totals.details < 5) { log(message); totals.details++; }
    }

    function errorText(error)
    {
        return String(error.description || error.message || error);
    }

    function readStyleFlag(style, name)
    {
        var match = new RegExp("(^|;)" + name + "=([^;]*)").exec(String(style || ""));
        return match ? match[2] : null;
    }

    function setStyleFlag(style, name, value)
    {
        style = String(style || "");
        var pattern = new RegExp("(^|;)" + name + "=[^;]*", "g");
        if (pattern.test(style)) return style.replace(pattern, "$1" + name + "=" + value);
        return style + (style.length && style.charAt(style.length - 1) != ";" ? ";" : "") + name + "=" + value + ";";
    }

    function setLabelFlag(geometry, name, flag)
    {
        var found = false;
        var pattern = new RegExp("(^|;)(\\$?" + name + "=)([^;]*)", "g");
        var result = geometry.replace(pattern, function(match, separator, label, value)
        {
            found = true;
            if (/(^|:)HDN=/.test(value)) value = value.replace(/(^|:)HDN=[^:]*/g, "$1HDN=" + flag);
            else value += (value.length ? ":" : "") + "HDN=" + flag;
            return separator + label + value;
        });
        if (!found)
            result += (result.length && result.charAt(result.length - 1) != ";" ? ";" : "") +
                (name == "LLB" ? "$LLB" : name) + "=HDN=" + flag + ";";
        return result;
    }

    function removeStyleFlag(style, name)
    {
        return String(style || "").replace(new RegExp("(^|;)" + name + "=[^;]*;?", "g"), "$1");
    }

    // "~" means the label segment was absent, "" that it had no HDN flag.
    function readLabelFlag(geometry, name)
    {
        var segment = new RegExp("(^|;)\\$?" + name + "=([^;]*)").exec(geometry);
        if (!segment) return "~";
        var hdn = /(^|:)HDN=([^:]*)/.exec(segment[2]);
        return hdn ? hdn[2] : "";
    }

    function restoreLabelFlag(geometry, name, flag)
    {
        if (flag == "~")
            return geometry.replace(new RegExp("(^|;)\\$?" + name + "=[^;]*;?", "g"), "$1");
        if (flag != "") return setLabelFlag(geometry, name, flag);
        return geometry.replace(new RegExp("(^|;)(\\$?" + name + "=)([^;]*)", "g"), function(match, separator, label, value)
        {
            return separator + label + value.replace(/(^|:)HDN=[^:]*/g, "").replace(/^:/, "");
        });
    }

    function safe(read)
    {
        try { return read(); }
        catch (ignored) { return null; }
    }

    // ---- Scope ------------------------------------------------------------------------------

    function wholeDiagram() { return { partial: false, matches: function() { return true; } }; }

    function oneConnector(connectorId)
    {
        return { partial: true, matches: function(link) { return link.ConnectorID == connectorId; } };
    }

    function connectedTo(elements)
    {
        return {
            partial: true,
            matches: function(link)
            {
                var connector = Repository.GetConnectorByID(link.ConnectorID);
                return connector != null &&
                    (elements[connector.ClientID] === true || elements[connector.SupplierID] === true);
            }
        };
    }

    // Selected tables of the open diagram; the right-clicked table is always included.
    function selectedElements(contextElementId)
    {
        var elements = {};
        var count = 0;
        var diagram = safe(function() { return Repository.GetCurrentDiagram(); });
        var objects = diagram ? safe(function() { return diagram.SelectedObjects; }) : null;
        try
        {
            for (var i = 0; objects != null && i < objects.Count; i++)
            {
                var elementId = objects.GetAt(i).ElementID;
                if (elementId && elements[elementId] !== true) { elements[elementId] = true; count++; }
            }
        }
        catch (ignored) {}
        if (contextElementId && elements[contextElementId] !== true) { elements[contextElementId] = true; count++; }
        return { elements: elements, count: count };
    }

    // ---- Backup of the original labels ------------------------------------------------------

    function backupText(link, geometry, suppressed)
    {
        var parts = ["v1", "S=" + (suppressed ? "1" : ""), "L=" + (link.HiddenLabels ? "1" : "0")];
        var hide = readStyleFlag(link.Style, "HideLabels");
        parts.push("H=" + encodeURIComponent(hide == null ? "~" : hide));
        for (var i = 0; i < LABELS.length; i++)
            parts.push(LABELS[i] + "=" + encodeURIComponent(readLabelFlag(geometry, LABELS[i])));
        return parts.join(";");
    }

    function parseBackup(text)
    {
        var parts = String(text || "").split(";");
        if (parts[0] != "v1") return null;
        var backup = {};
        for (var i = 1; i < parts.length; i++)
        {
            var at = parts[i].indexOf("=");
            if (at > 0) backup[parts[i].substring(0, at)] = decodeURIComponent(parts[i].substring(at + 1));
        }
        return backup;
    }

    function findTag(connector, tagName)
    {
        var tags = connector.TaggedValues;
        for (var i = 0; i < tags.Count; i++)
            if (String(tags.GetAt(i).Name) == tagName) return { tags: tags, index: i, tag: tags.GetAt(i) };
        return null;
    }

    function getConnector(connectorId)
    {
        var connector = Repository.GetConnectorByID(connectorId);
        if (connector == null) throw new Error(msg("noConnector", connectorId));
        return connector;
    }

    // Keeps the oldest backup: a second cleaning must not overwrite the labels from before the first.
    function saveBackup(connectorId, tagName, text, suppressed)
    {
        var connector = getConnector(connectorId);
        var found = findTag(connector, tagName);
        var tag = found ? found.tag : null;
        if (tag != null)
        {
            var old = parseBackup(tag.Value);
            if (old == null) throw new Error(msg("backupUnreadable"));
            if (!suppressed || old.S == "1") return;
            tag.Value = String(tag.Value).replace(/;S=[^;]*/, ";S=1"); // Remember the diagram-wide suppression too.
        }
        else
        {
            tag = connector.TaggedValues.AddNew(tagName, "");
            tag.Value = text;
        }
        if (!tag.Update()) throw new Error(msg("backupNotSaved", tag.GetLastError()));
    }

    // ---- Cleaning and restoring one diagram -------------------------------------------------

    function cleanLinks(diagram, targets, scope, name, tagName)
    {
        var refresh = false;
        var suppressed = readStyleFlag(diagram.StyleEx, "SuppConnectorLabels") == "1";
        // Lifting the diagram-wide suppression would also reveal labels outside a partial scope.
        if (suppressed && scope.partial)
        {
            report(msg("suppressedPartial", name));
            return false;
        }

        // First keep the original labels; a relationship whose copy fails is left untouched.
        var pending = [];
        var suppressionSaved = false;
        for (var i = 0; i < targets.length; i++)
        {
            var link = targets[i];
            try
            {
                var original = String(link.Geometry || "");
                var geometry = original;
                for (var j = 0; j < LABELS.length; j++) geometry = setLabelFlag(geometry, LABELS[j], FLAGS[j]);
                var style = setStyleFlag(link.Style, "HideLabels", "0");
                var changed = geometry != original || style != String(link.Style || "") || link.HiddenLabels;
                if (changed || suppressed)
                    saveBackup(link.ConnectorID, tagName, backupText(link, original, suppressed), suppressed);
                if (changed) pending.push({ link: link, index: i, geometry: geometry, style: style });
                else totals.unchanged++;
                if (suppressed) suppressionSaved = true;
            }
            catch (error) { report(msg("link", name, i + 1, errorText(error))); }
        }

        if (suppressed && suppressionSaved)
        {
            // A failure here propagates: the caller reloads the diagram and no label is changed.
            diagram.StyleEx = setStyleFlag(diagram.StyleEx, "SuppConnectorLabels", "0");
            if (!diagram.Update()) throw new Error(msg("diagramLocked", diagram.GetLastError()));
            refresh = true;
        }
        else if (suppressed)
        {
            // Without a copy that records it, the diagram-wide suppression could not be restored.
            report(msg("backupFailed", name));
            return false;
        }
        for (var i = 0; i < pending.length; i++)
        {
            var item = pending[i];
            try
            {
                refresh = true;
                item.link.HiddenLabels = false;
                item.link.Style = item.style;
                item.link.Geometry = item.geometry;
                if (!item.link.Update()) throw new Error(item.link.GetLastError());
                totals.updated++;
            }
            catch (error) { report(msg("link", name, item.index + 1, errorText(error))); }
        }
        return refresh;
    }

    function restoreLinks(diagram, targets, scope, name, tagName)
    {
        var refresh = false;
        var suppress = false;
        for (var i = 0; i < targets.length; i++)
        {
            var link = targets[i];
            try
            {
                var connector = getConnector(link.ConnectorID);
                var found = findTag(connector, tagName);
                if (found == null) { totals.unchanged++; continue; }
                var backup = parseBackup(found.tag.Value);
                if (backup == null) throw new Error(msg("backupUnreadable"));
                if (backup.S == "1") suppress = true;

                var original = String(link.Geometry || "");
                var geometry = original;
                for (var j = 0; j < LABELS.length; j++)
                    if (backup[LABELS[j]] != null) geometry = restoreLabelFlag(geometry, LABELS[j], backup[LABELS[j]]);
                var style = backup.H == null ? String(link.Style || "") : backup.H == "~" ?
                    removeStyleFlag(link.Style, "HideLabels") : setStyleFlag(link.Style, "HideLabels", backup.H);
                var hidden = backup.L == "1";
                if (geometry != original || style != String(link.Style || "") || hidden != !!link.HiddenLabels)
                {
                    refresh = true;
                    link.HiddenLabels = hidden;
                    link.Style = style;
                    link.Geometry = geometry;
                    if (!link.Update()) throw new Error(link.GetLastError());
                }
                found.tags.DeleteAt(found.index, false);
                found.tags.Refresh();
                totals.updated++;
            }
            catch (error) { report(msg("link", name, i + 1, errorText(error))); }
        }
        if (suppress)
        {
            if (scope.partial)
                log(msg("partialUndo", name));
            else if (readStyleFlag(diagram.StyleEx, "SuppConnectorLabels") != "1")
            {
                refresh = true;
                try
                {
                    diagram.StyleEx = setStyleFlag(diagram.StyleEx, "SuppConnectorLabels", "1");
                    if (!diagram.Update()) throw new Error(diagram.GetLastError());
                }
                catch (error) { report(msg("diagramSetting", name, errorText(error))); }
            }
        }
        return refresh;
    }

    function processDiagram(diagramId, scope, name)
    {
        var current = safe(function() { return Repository.GetCurrentDiagram(); });
        var isOpen = current != null && current.DiagramID == diagramId;
        // SaveDiagram is a void API; a thrown failure prevents any label writes.
        if (isOpen) Repository.SaveDiagram(diagramId);
        var diagram = Repository.GetDiagramByID(diagramId);
        if (diagram == null || diagram.DiagramID != diagramId)
            throw new Error(msg("missingDiagram", name));
        totals.diagrams++;

        var targets = [];
        var readErrors = 0;
        for (var i = 0; i < diagram.DiagramLinks.Count; i++)
        {
            try
            {
                var item = diagram.DiagramLinks.GetAt(i);
                // Undo also covers relationships hidden after they were cleaned.
                if ((UNDO || !item.IsHidden) && scope.matches(item)) targets.push(item);
            }
            catch (error) { readErrors++; report(msg("readLink", name, i + 1, errorText(error))); }
        }
        if (targets.length == 0) return { empty: true, readErrors: readErrors };

        var refresh = true; // Until the work below reports otherwise, COM objects may hold changes.
        try
        {
            var tagName = BACKUP_TAG + diagramId;
            refresh = UNDO ? restoreLinks(diagram, targets, scope, name, tagName) :
                cleanLinks(diagram, targets, scope, name, tagName);
        }
        finally
        {
            if (refresh && isOpen)
            {
                try { Repository.ReloadDiagram(diagramId); }
                catch (error) { report(msg("refresh", name, errorText(error))); }
            }
        }
        return { empty: false, readErrors: readErrors };
    }

    function collectDiagrams(pkg, list)
    {
        for (var i = 0; i < pkg.Diagrams.Count; i++)
        {
            try { var diagram = pkg.Diagrams.GetAt(i); list.push({ id: diagram.DiagramID, name: diagram.Name }); }
            catch (error) { report(msg("packageDiagram", pkg.Name, i + 1, errorText(error))); }
        }
        for (var i = 0; i < pkg.Packages.Count; i++)
        {
            try { collectDiagrams(pkg.Packages.GetAt(i), list); }
            catch (error) { report(msg("subPackage", pkg.Name, i + 1, errorText(error))); }
        }
        return list;
    }

    // ---- Entry point --------------------------------------------------------------------------

    function summary(scopeText)
    {
        log(msg(UNDO ? "summaryUndo" : "summaryClean", scopeText, totals.updated, totals.unchanged, totals.errors) +
            (totals.errors > totals.details ? msg("details", totals.details) : ""));
    }

    function main()
    {
        var type = safe(function() { return Repository.GetContextItemType(); });
        var context = type == null ? null : safe(function() { return Repository.GetContextObject(); });

        if (type == OT_PACKAGE && context != null)
        {
            var diagrams = collectDiagrams(context, []);
            if (diagrams.length == 0) { log(msg("emptyPackage", context.Name)); return; }
            for (var i = 0; i < diagrams.length; i++)
            {
                try { processDiagram(diagrams[i].id, wholeDiagram(), diagrams[i].name); }
                catch (error) { report(diagrams[i].name + ": " + errorText(error)); }
            }
            summary(msg("scopePackage", context.Name, totals.diagrams));
            return;
        }

        var current = safe(function() { return Repository.GetCurrentDiagram(); });
        var diagramId = current ? current.DiagramID : 0;
        var scope = wholeDiagram();
        var scopeText = msg("scopeDiagram");

        if (type == OT_CONNECTOR && context != null && context.ConnectorID)
        {
            scope = oneConnector(context.ConnectorID);
            scopeText = msg("scopeLink");
        }
        else if (type == OT_ELEMENT && context != null && context.ElementID)
        {
            var selection = selectedElements(context.ElementID);
            scope = connectedTo(selection.elements);
            scopeText = selection.count == 1 ? msg("scopeTable") : msg("scopeTables", selection.count);
        }
        var name = current ? String(current.Name) : "";
        if (type == OT_DIAGRAM && context != null && context.DiagramID)
        {
            diagramId = context.DiagramID; // Also works from the Project Browser on a closed diagram.
            name = String(context.Name);
        }

        if (!diagramId) { log(msg("noDiagram")); return; }
        var result = processDiagram(diagramId, scope, name);
        if (result.empty)
        {
            log(result.readErrors ? msg("unreadable", totals.errors) :
                msg(UNDO ? "nothingToUndo" : "nothingToClean", scopeText));
            return;
        }
        summary(scopeText);
    }

    try { main(); }
    catch (error) { log(msg(UNDO ? "stoppedUndo" : "stoppedClean", errorText(error))); }
})();
