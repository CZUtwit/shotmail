import assert from 'node:assert/strict';
import test from 'node:test';
import { nextCheck, parseMx } from '../../../worker/src/utils/mx.ts';

const mx = (...records) => parseMx({ Status: 0, Answer: records.map(data => ({ type: 15, data })) });

test('MX names are normalized and deduplicated', () => {
    assert.deepEqual(mx('10 MX.Example.', '20 mx.example', '0 mail.example.'), {
        status: 'ok', hosts: ['mx.example', 'mail.example'],
    });
});

test('missing, null MX and NXDOMAIN are definitive negative answers', () => {
    assert.equal(parseMx({ Status: 0 }).status, 'missing');
    assert.equal(mx('0 .').status, 'nullMx');
    assert.equal(parseMx({ Status: 3 }).status, 'nxdomain');
});

test('resolver errors and malformed records cannot trip the circuit', () => {
    for (const result of [parseMx({ Status: 2 }), parseMx({ Status: 0, TC: true }),
        parseMx({ Status: 0, Answer: [{}] }), mx('bad'), mx('0 .', '1 mx.example.'), mx('99999 mx.example'), mx('0 -.test')]) {
        assert.equal(result.status, 'unknown');
    }
});

test('only consecutive negative responses mark a domain down and only valid MX recovers it', () => {
    let last;
    const check = result => (last = nextCheck('example.com', result, last)).unhealthy;
    assert.equal(check(mx()), false);
    assert.equal(check(parseMx({ Status: 2 })), false);
    assert.equal(check(mx()), false);
    assert.equal(check(mx('0 .')), true);
    assert.equal(check(parseMx({ Status: 2 })), true);
    assert.equal(check(mx('1 mx.example.com.')), false);
});
