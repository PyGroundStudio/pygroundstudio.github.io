"""Offline oracle for repository-owned fixtures. Browser comparison is tested separately."""
import pathlib
import math
import json


def matches(actual, expected):
    if type(expected) in (int, float):
        return type(actual) in (int, float) and math.isclose(actual, expected, rel_tol=1e-7, abs_tol=1e-8)
    if type(actual) is not type(expected):
        return False
    if isinstance(expected, list):
        return len(actual) == len(expected) and all(matches(a,b) for a,b in zip(actual,expected))
    if isinstance(expected, dict):
        return actual.keys() == expected.keys() and all(matches(actual[k], v) for k,v in expected.items())
    return actual == expected



source = pathlib.Path(__file__).resolve().parents[1] / 'src/workers/execute.py'
exec(compile(source.read_text(encoding='utf8'), str(source), 'exec'))


def check(payload, replay=None):
    request = dict(payload, cases=[{'args': c['args']} for c in payload['cases']])
    rows = json.loads(execute(request))
    for row, case in zip(rows, payload['cases'], strict=True):
        row['passed'] = 'error' not in row and matches(row.get('value'), case['expected'])
    if replay is not None:
        packet = dict(id=payload['day'], expected=[c['expected'] for c in payload['cases']], rows=rows)
        replay.write((json.dumps(packet)+'\n').encode())
    return json.dumps(rows)
