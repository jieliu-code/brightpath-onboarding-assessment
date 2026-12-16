import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progress, snapshot } from './core.mjs';
test('progress follows completion and reopening', () => { const tasks=[{done:false},{done:false}]; assert.equal(progress(tasks).status,'Not Started'); tasks[0].done=true; assert.equal(progress(tasks).percent,50); tasks[1].done=true; assert.equal(progress(tasks).status,'Completed'); tasks[0].done=false; assert.equal(progress(tasks).status,'In Progress'); });
test('assigned tasks are independent snapshots with relative due dates', () => { const template={id:'c',name:'Company',category:'Company-wide',tasks:[{id:'t',title:'Original',offset:-1}]}; const tasks=snapshot([template],'2026-01-02'); template.tasks[0].title='Changed'; assert.equal(tasks[0].title,'Original'); assert.equal(tasks[0].due,'2026-01-01'); });

test('task filters count incomplete overdue and upcoming tasks consistently', async () => {
  const { taskCounts, filterTasks } = await import('./core.mjs');
  const tasks = [
    { id: 'late', due: '2026-12-08', done: false },
    { id: 'today', due: '2026-12-09', done: false },
    { id: 'future', due: '2026-12-10', done: false },
    { id: 'done', due: '2026-12-01', done: true }
  ];
  assert.deepEqual(taskCounts(tasks, '2026-12-09'), { all: 4, overdue: 1, upcoming: 2, completed: 1 });
  assert.deepEqual(filterTasks(tasks, 'overdue', '2026-12-09').map(t => t.id), ['late']);
  assert.deepEqual(filterTasks(tasks, 'upcoming', '2026-12-09').map(t => t.id), ['today', 'future']);
  assert.deepEqual(filterTasks(tasks, 'completed', '2026-12-09').map(t => t.id), ['done']);
  assert.deepEqual(taskCounts([], '2026-12-09'), { all: 0, overdue: 0, upcoming: 0, completed: 0 });
});

test('tooltip placement stays within the viewport and flips below near the top', async () => {
  const { tooltipPosition } = await import('./core.mjs');
  assert.deepEqual(tooltipPosition({left: 290, top: 8, bottom: 28}, {width: 205, height: 40}, {width: 320, height: 200}), {left: 107, top: 36});
  assert.deepEqual(tooltipPosition({left: 2, top: 160, bottom: 180}, {width: 205, height: 40}, {width: 320, height: 200}), {left: 8, top: 112});
});
