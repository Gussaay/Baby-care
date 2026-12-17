import test from 'node:test';import assert from 'node:assert';
import {scheduleFor,labFlag,courseDay} from './health.js';
test('schedule',()=>{const s=scheduleFor('2026-01-01',{},'2026-05-01');assert.equal(s.visits[1].due,'2026-03-01');assert.ok(s.overdue>0);assert.ok(s.total>s.done)});
test('lab',()=>{assert.equal(labFlag('40.2','34','40'),'high');assert.equal(labFlag('<5','',''),'unconfirmed')});
test('course',()=>{assert.deepEqual(courseDay('2026-01-01',5,'2026-01-02'),{day:2,finished:false,notStarted:false})});
