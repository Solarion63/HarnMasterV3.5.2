import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { geometry, compare } from "./audit-icon-provenance.mjs";

const svg = (body, attrs = "") => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" '+attrs+'>'+body+'</svg>';
const art = '<path fill="#fff" d="M10 10L20 20Z"/>';
const background = '<path d="M0 0h512v512H0z"/>';
test("color and canonical background changes preserve candidate geometry", () => {
  const original = geometry(svg(background + art));
  const modified = geometry(svg('<path fill="#000" d="M 10,10 L 20,20 Z"/>'));
  assert.equal(original.key, modified.key);
  assert.equal(original.background, true);
  assert.equal(modified.background, false);
});
test("different path command case, geometry and viewBox do not match", () => {
  const a = geometry(svg(art));
  for (const b of [svg(art.replace("L20","l20")), svg(art.replace("20 20","21 20")), svg(art).replace("512 512","256 256")]) {
    assert.notEqual(a.key, geometry(b).key);
  }
});
test("unsupported or potentially rendering-altering constructs are rejected", () => {
  for (const body of ['<g>'+art+'</g>', '<circle r="10"/>', art.replace('fill="#fff"','transform="scale(2)"'), art.replace('fill="#fff"','style="fill:red"'), art.replace('fill="#fff"','fill-rule="evenodd"'), art.replace('fill="#fff"','stroke="red"'), '<path d="M10 10X20 20"/>']) {
    assert.equal(geometry(svg(body)), null);
  }
  assert.equal(geometry(svg(art,'preserveAspectRatio="none"')), null);
});
test("comments are ignored, but malformed or nested comment markers are rejected", () => {
  const plain = geometry(svg(art));
  assert.equal(geometry('<!-- Game-Icons -->'+svg('<!-- art -->'+art)).key, plain.key);
  assert.equal(geometry(svg('<!-- html-style end --!>'+art)).key, plain.key);
  for (const body of ['<!<!---->--'+art, '<!-- unterminated '+art, '<!--<!---->-->'+'<path d="M3 3L4 4Z"/>'+art, '<!--<!-- x --!>--!>'+'<path d="M3 3L4 4Z"/>'+art]) {
    assert.equal(geometry(svg(body)), null);
  }
});
test("directory scan distinguishes exact, candidate, ambiguous, unmatched and unsupported", () => {
  const root = mkdtempSync(join(tmpdir(),"hm3-icon-audit-"));
  try {
    const upstream = join(root,"upstream"), local = join(root,"local");
    mkdirSync(join(upstream,"artist"),{recursive:true}); mkdirSync(local);
    writeFileSync(join(upstream,"artist","one.svg"),svg(background+art));
    writeFileSync(join(upstream,"artist","two.svg"),svg('<path d="M1 1L2 2Z"/>'));
    writeFileSync(join(upstream,"artist","three.svg"),svg('<path d="M1 1L2 2Z"/>'));
    writeFileSync(join(local,"exact.svg"),svg(background+art));
    writeFileSync(join(local,"renamed.svg"),svg(art.replace("#fff","#000")));
    writeFileSync(join(local,"ambiguous.svg"),svg('<path d="M1 1L2 2Z"/>'));
    writeFileSync(join(local,"unmatched.svg"),svg('<path d="M3 3L4 4Z"/>'));
    writeFileSync(join(local,"unsupported.svg"),svg('<circle r="4"/>'));
    const rows = Object.fromEntries(compare(local,upstream).map(r=>[r.path,r]));
    assert.equal(rows["exact.svg"].status,"exact");
    assert.equal(rows["renamed.svg"].status,"geometry-candidate");
    assert.equal(rows["renamed.svg"].candidates[0].backgroundRemoved,true);
    assert.equal(rows["ambiguous.svg"].status,"ambiguous");
    assert.equal(rows["ambiguous.svg"].candidates.length,2);
    assert.equal(rows["unmatched.svg"].status,"unmatched");
    assert.equal(rows["unsupported.svg"].status,"unsupported");
  } finally { rmSync(root,{recursive:true,force:true}); }
});
