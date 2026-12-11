// EA Cardinality Cleaner 0.4.0
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Ahmed Ali
// Standalone EA JScript. Paste this same file into each script group you want to use:
//   Diagram group  -> right-click the diagram background: the whole diagram
//   Link group     -> right-click a relationship: only that relationship
//   Element group  -> right-click one of the selected tables: their relationships
//   Package group  -> right-click a package: every diagram in it and its sub-packages
// The scope comes from what was right-clicked. No dialogs, local files or automatic undo.

(function()
{
    var VERSION = "0.4.0";
    var LABELS = ["LLB", "LRB", "LLT", "LRT", "LMT", "LMB", "IRHS", "ILHS"];
    var FLAGS = ["0", "0", "1", "1", "1", "1", "1", "1"];
    var OT_ELEMENT = 4, OT_PACKAGE = 5, OT_CONNECTOR = 7, OT_DIAGRAM = 8;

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

    // ---- Cleaning one diagram ---------------------------------------------------------------

    function cleanDiagram(diagramId, scope, name)
    {
        var current = safe(function() { return Repository.GetCurrentDiagram(); });
        var isOpen = current != null && current.DiagramID == diagramId;
        // SaveDiagram is a void API; a thrown failure prevents any label writes.
        if (isOpen) Repository.SaveDiagram(diagramId);
        var diagram = Repository.GetDiagramByID(diagramId);
        if (diagram == null || diagram.DiagramID != diagramId)
            throw new Error("Il diagramma " + name + " non e' disponibile. Nessuna etichetta modificata.");
        totals.diagrams++;

        var targets = [];
        var readErrors = 0;
        for (var i = 0; i < diagram.DiagramLinks.Count; i++)
        {
            try
            {
                var item = diagram.DiagramLinks.GetAt(i);
                if (!item.IsHidden && scope.matches(item)) targets.push(item);
            }
            catch (error) { readErrors++; report(name + ", lettura relazione " + (i + 1) + ": " + errorText(error)); }
        }
        if (targets.length == 0) return { empty: true, readErrors: readErrors };

        var refresh = false;
        try
        {
            if (readStyleFlag(diagram.StyleEx, "SuppConnectorLabels") == "1")
            {
                // Lifting the diagram-wide suppression would also reveal labels outside a partial scope.
                if (scope.partial)
                {
                    report(name + ": le etichette sono nascoste in tutto il diagramma. Esegui prima " +
                        "la pulizia dell'intero diagramma. Nessuna etichetta modificata.");
                    return { empty: false, readErrors: readErrors };
                }
                refresh = true;
                diagram.StyleEx = setStyleFlag(diagram.StyleEx, "SuppConnectorLabels", "0");
                if (!diagram.Update()) throw new Error("Diagramma non aggiornabile: " + diagram.GetLastError());
            }
            for (var i = 0; i < targets.length; i++)
            {
                var link = targets[i];
                try
                {
                    var geometry = String(link.Geometry || "");
                    for (var j = 0; j < LABELS.length; j++) geometry = setLabelFlag(geometry, LABELS[j], FLAGS[j]);
                    var style = setStyleFlag(link.Style, "HideLabels", "0");
                    if (geometry == String(link.Geometry || "") && style == String(link.Style || "") && !link.HiddenLabels)
                    {
                        totals.unchanged++;
                        continue;
                    }
                    refresh = true;
                    link.HiddenLabels = false;
                    link.Style = style;
                    link.Geometry = geometry;
                    if (!link.Update()) throw new Error(link.GetLastError());
                    totals.updated++;
                }
                catch (error) { report(name + ", relazione " + (i + 1) + ": " + errorText(error)); }
            }
        }
        finally
        {
            if (refresh && isOpen)
            {
                try { Repository.ReloadDiagram(diagramId); }
                catch (error) { report(name + ", aggiornamento vista: " + errorText(error)); }
            }
        }
        return { empty: false, readErrors: readErrors };
    }

    function collectDiagrams(pkg, list)
    {
        for (var i = 0; i < pkg.Diagrams.Count; i++)
        {
            try { var diagram = pkg.Diagrams.GetAt(i); list.push({ id: diagram.DiagramID, name: diagram.Name }); }
            catch (error) { report("Pacchetto " + pkg.Name + ", diagramma " + (i + 1) + ": " + errorText(error)); }
        }
        for (var i = 0; i < pkg.Packages.Count; i++)
        {
            try { collectDiagrams(pkg.Packages.GetAt(i), list); }
            catch (error) { report("Pacchetto " + pkg.Name + ", sotto-pacchetto " + (i + 1) + ": " + errorText(error)); }
        }
        return list;
    }

    // ---- Entry point --------------------------------------------------------------------------

    function summary(scopeText)
    {
        log("Ambito: " + scopeText + ". Aggiornate: " + totals.updated + "; gia' corrette: " + totals.unchanged +
            "; errori: " + totals.errors + "." +
            (totals.errors > totals.details ? " Mostrati i primi " + totals.details + " dettagli." : ""));
    }

    function main()
    {
        var type = safe(function() { return Repository.GetContextItemType(); });
        var context = type == null ? null : safe(function() { return Repository.GetContextObject(); });

        if (type == OT_PACKAGE && context != null)
        {
            var diagrams = collectDiagrams(context, []);
            if (diagrams.length == 0) { log("Nessun diagramma nel pacchetto " + context.Name + "."); return; }
            for (var i = 0; i < diagrams.length; i++)
            {
                try { cleanDiagram(diagrams[i].id, wholeDiagram(), diagrams[i].name); }
                catch (error) { report(diagrams[i].name + ": " + errorText(error)); }
            }
            summary("pacchetto " + context.Name + " (" + totals.diagrams + " diagrammi)");
            return;
        }

        var current = safe(function() { return Repository.GetCurrentDiagram(); });
        var diagramId = current ? current.DiagramID : 0;
        var scope = wholeDiagram();
        var scopeText = "tutto il diagramma";

        if (type == OT_CONNECTOR && context != null && context.ConnectorID)
        {
            scope = oneConnector(context.ConnectorID);
            scopeText = "relazione selezionata";
        }
        else if (type == OT_ELEMENT && context != null && context.ElementID)
        {
            var selection = selectedElements(context.ElementID);
            scope = connectedTo(selection.elements);
            scopeText = selection.count == 1 ? "relazioni della tabella selezionata" :
                "relazioni delle " + selection.count + " tabelle selezionate";
        }
        var name = current ? String(current.Name) : "";
        if (type == OT_DIAGRAM && context != null && context.DiagramID)
        {
            diagramId = context.DiagramID; // Also works from the Project Browser on a closed diagram.
            name = String(context.Name);
        }

        if (!diagramId) { log("Apri un diagramma e riesegui la pulizia."); return; }
        var result = cleanDiagram(diagramId, scope, name);
        if (result.empty)
        {
            log(result.readErrors ? "Nessuna relazione leggibile. Errori: " + totals.errors + "." :
                "Nessuna relazione visibile da pulire (" + scopeText + ").");
            return;
        }
        summary(scopeText);
    }

    try { main(); }
    catch (error) { log("Pulizia interrotta: " + errorText(error)); }
})();
