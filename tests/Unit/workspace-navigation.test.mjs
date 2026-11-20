import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(
    new URL(
        '../../resources/js/components/workspace/navigation.ts',
        import.meta.url,
    ),
    'utf8',
);
const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
    },
});
const { localUrl, paneIndexFor, recordNavigation } = await import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);
const origin = 'https://app.example.test';

void test('workspace URLs preserve canonical local paths, query values and fragments', () => {
    for (const value of [
        '/dashboard',
        '/admin/users?search=Jane%20Doe&per_page=10#profile',
        '/admin/users?next=https://example.test',
    ])
        assert.equal(localUrl(value, origin), value);
});

void test('workspace URLs reject external, malformed and silently normalized inputs', () => {
    for (const value of [
        null,
        {},
        'dashboard',
        'https://app.example.test/dashboard',
        'https://other.example.test/',
        '//other.example.test/',
        '/\\other.example.test/',
        '/dashboard\n',
        '/dashboard\u0000',
        '/dashboard\u007f',
        '/admin/../dashboard',
        '/admin/%invalid',
        '/dashboard?search=a b',
    ])
        assert.equal(localUrl(value, origin), null, JSON.stringify(value));
});

void test('workspace messages identify only the two exact iframe IDs', () => {
    assert.equal(paneIndexFor('workspace-pane-0'), 0);
    assert.equal(paneIndexFor('workspace-pane-1'), 1);
    for (const value of [
        undefined,
        null,
        0,
        '0',
        'workspace-pane-2',
        'workspace-pane-01',
        'other-frame',
    ])
        assert.equal(paneIndexFor(value), null);
});

void test('explicit history traversal and new branches leave other window history unchanged', () => {
    const a = {
        entries: ['/dashboard', '/admin/users', '/admin/groups'],
        cursor: 2,
    };
    const b = { entries: ['/dashboard', '/admin/permissions'], cursor: 1 };
    const back = recordNavigation(a, '/admin/users', 1);
    assert.deepEqual(back, { entries: a.entries, cursor: 1 });
    assert.deepEqual(recordNavigation(back, '/admin/activity-logs'), {
        entries: ['/dashboard', '/admin/users', '/admin/activity-logs'],
        cursor: 2,
    });
    assert.deepEqual(a, {
        entries: ['/dashboard', '/admin/users', '/admin/groups'],
        cursor: 2,
    });
    assert.deepEqual(b, {
        entries: ['/dashboard', '/admin/permissions'],
        cursor: 1,
    });
});

void test('duplicate navigation reports do not add duplicate history entries', () => {
    const history = {
        entries: ['/dashboard', '/admin/users?search=test'],
        cursor: 1,
    };
    assert.equal(
        recordNavigation(history, '/admin/users?search=test'),
        history,
    );
});
