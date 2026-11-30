import test from 'node:test';
import assert from 'node:assert/strict';
import {fit,isStale,frameRate} from '../core.js';
test('watchdog detects a frame over the timeout',()=>{assert.equal(isStale(750,0),false);assert.equal(isStale(751,0),true)});
test('fit preserves aspect ratio and scale',()=>{assert.deepEqual(fit(1920,1080,960,540,1),[1,1]);assert.ok(Math.abs(fit(1920,1080,500,500,1)[0]-1)<1e-12);assert.ok(Math.abs(fit(1920,1080,500,500,2)[1]-1.125)<1e-12)});
test('rate uses the measured elapsed window',()=>{assert.equal(frameRate(30,1000),30);assert.equal(frameRate(15,500),30);assert.equal(frameRate(10,0),0)});

