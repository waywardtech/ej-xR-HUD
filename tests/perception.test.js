import test from 'node:test';
import assert from 'node:assert/strict';
import {DwellSelector} from '../perception.js';
const target={id:'target',x:.5,y:.5};
test('requires continuous centre dwell before selection',()=>{const d=new DwellSelector();assert.equal(d.update(target,0).selected,false);assert.equal(d.update(target,400).selected,false);assert.equal(d.update(target,800).selected,false);assert.equal(d.update(target,1200).selected,false);assert.equal(d.update(target,1600).selected,false);assert.equal(d.update(target,2000).selected,true)});
test('loss, movement and identity change clear selection',()=>{const d=new DwellSelector({dwellMs:100,expiryMs:500});d.update(target,0);assert.equal(d.update(target,100).selected,true);assert.equal(d.update({...target,x:.8},101).selected,false);d.update(target,200);assert.equal(d.update({...target,id:'other'},300).selected,false);assert.equal(d.update(null,801).id,null)});
test('a gap beyond expiry cannot select an old observation',()=>{const d=new DwellSelector({dwellMs:1000,expiryMs:500});d.update(target,0);assert.equal(d.update(target,1500).selected,false);assert.equal(d.update(null,2001).id,null)});
