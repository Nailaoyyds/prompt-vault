#!/usr/bin/env node

"use strict";

const { readFileSync, writeFileSync, existsSync, mkdirSync } = require("fs");
const { join } = require("path");
const { homedir } = require("os");

const VAULT_DIR = join(homedir(), ".prompt-vault");
const VAULT_FILE = join(VAULT_DIR, "vault.json");

function ensure() {
    if (!existsSync(VAULT_DIR)) mkdirSync(VAULT_DIR, { recursive: true });
    if (!existsSync(VAULT_FILE)) writeFileSync(VAULT_FILE, "{}", "utf-8");
}

function load() {
    ensure();
    return JSON.parse(readFileSync(VAULT_FILE, "utf-8"));
}

function save(data) {
    writeFileSync(VAULT_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// ---- Commands ----

function add(name, content, tags) {
    var vault = load();
    if (vault[name]) { console.log('Already exists: ' + name); return; }
    var tagList = tags ? tags.split(",").map(function(t) { return t.trim(); }) : [];
    vault[name] = { content: content, tags: tagList,
        created: new Date().toISOString(), updated: new Date().toISOString() };
    save(vault);
    console.log('Added: ' + name);
}

function list(filter) {
    var vault = load();
    var entries = Object.entries(vault);
    if (entries.length === 0) { console.log("No prompts stored."); return; }
    console.log("\n" + entries.length + " prompt(s):\n");
    for (var i = 0; i < entries.length; i++) {
        var name = entries[i][0], data = entries[i][1];
        if (filter && name.indexOf(filter) === -1 &&
            !data.tags.some(function(t) { return t.indexOf(filter) !== -1; })) continue;
        var preview = data.content.length > 80
            ? data.content.slice(0, 77) + "..." : data.content;
        console.log("  " + name);
        console.log("    Tags: " + (data.tags.join(", ") || "(none)"));
        console.log("    " + preview);
        console.log();
    }
}

function show(name) {
    var vault = load();
    if (!vault[name]) { console.log("Not found: " + name); return; }
    var p = vault[name];
    console.log("\n=== " + name + " ===");
    console.log("Tags: " + (p.tags.join(", ") || "(none)"));
    console.log("Updated: " + p.updated);
    console.log("\n" + p.content + "\n");
}

function remove(name) {
    var vault = load();
    if (!vault[name]) { console.log("Not found: " + name); return; }
    delete vault[name];
    save(vault);
    console.log("Deleted: " + name);
}

function update(name, newContent) {
    var vault = load();
    if (!vault[name]) { console.log("Not found: " + name); return; }
    vault[name].content = newContent;
    vault[name].updated = new Date().toISOString();
    save(vault);
    console.log("Updated: " + name);
}

function tag(name, tags) {
    var vault = load();
    if (!vault[name]) { console.log("Not found: " + name); return; }
    vault[name].tags = tags.split(",").map(function(t) { return t.trim(); });
    vault[name].updated = new Date().toISOString();
    save(vault);
    console.log("Tagged: " + name);
}

function exportPrompts(format) {
    var vault = load();
    format = format || "json";
    if (format === "json") {
        console.log(JSON.stringify(vault, null, 2));
    } else {
        var names = Object.keys(vault);
        for (var i = 0; i < names.length; i++) {
            var n = names[i], d = vault[n];
            console.log("## " + n);
            console.log("_Tags: " + (d.tags.join(", ") || "none") + "_");
            console.log("\n" + d.content + "\n\n---\n");
        }
    }
}

async function test(name, model) {
    var vault = load();
    if (!vault[name]) { console.log("Not found: " + name); return; }
    var apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) { console.log("OPENAI_API_KEY not set."); return; }
    var apiBase = process.env.OPENAI_API_BASE || "https://api.openai.com/v1";
    model = model || "gpt-4o-mini";
    console.log("Testing '" + name + "' with " + model + "...\n---");
    try {
        var resp = await fetch(apiBase + "/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
            body: JSON.stringify({ model: model, messages: [{ role: "user", content: vault[name].content }], max_tokens: 500, temperature: 0.7 })
        });
        if (!resp.ok) { console.log("API error " + resp.status + ": " + await resp.text()); return; }
        var data = await resp.json();
        console.log(data.choices[0].message.content);
        console.log("---\nTokens: " + (data.usage ? data.usage.total_tokens : "N/A"));
    } catch (e) { console.log("Error: " + e.message); }
}

// ---- CLI Router ----
var args = process.argv.slice(2);
var cmd = args[0];

var usage = "\nprompt-vault -- AI Prompt Manager\n\n" +
    "Commands:\n" +
    "  add    <name> <content> [tags]   Store a new prompt\n" +
    "  list   [filter]                  List all prompts\n" +
    "  show   <name>                    Show full prompt\n" +
    "  update <name> <new-content>      Modify a prompt\n" +
    "  delete <name>                    Remove a prompt\n" +
    "  tag    <name> <tag1,tag2,...>    Add tags\n" +
    "  export [json|markdown]           Export all prompts\n" +
    "  test   <name> [model]            Test against LLM\n" +
    "\nVault: " + VAULT_DIR + "\n";

switch (cmd) {
    case "add":
        if (args.length < 3) { console.log("Usage: prompt-vault add <name> <content> [tags]"); break; }
        add(args[1], args[2], args[3]);
        break;
    case "list": case "ls":
        list(args[1]);
        break;
    case "show": case "get":
        if (!args[1]) { console.log("Usage: prompt-vault show <name>"); break; }
        show(args[1]);
        break;
    case "update": case "edit":
        if (args.length < 3) { console.log("Usage: prompt-vault update <name> <new-content>"); break; }
        update(args[1], args[2]);
        break;
    case "delete": case "rm":
        if (!args[1]) { console.log("Usage: prompt-vault delete <name>"); break; }
        remove(args[1]);
        break;
    case "tag":
        if (args.length < 3) { console.log("Usage: prompt-vault tag <name> <tag1,tag2,...>"); break; }
        tag(args[1], args[2]);
        break;
    case "export":
        exportPrompts(args[1] || "json");
        break;
    case "test":
        if (!args[1]) { console.log("Usage: prompt-vault test <name> [model]"); break; }
        test(args[1], args[2] || "gpt-4o-mini");
        break;
    default:
        console.log(usage);
}
