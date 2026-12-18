"""Independent examples withheld from browser packs, public in source.

Each named misconception must pass the learner's example and be caught on
the independent input. Never derive the expected answer from the reference.
"""
import copy
import json
import subprocess

# topic, input, expected, correct fragment, faulty replacement, misconception
checks = [
    (1, [135], 60, '(paid + 59) // 60', '(paid + 60) // 60', 'charge extra hour on exact boundary'),
    (2, [7, [4, 3]], 0, 'load > capacity', 'load >= capacity', 'reject exact fit'),
    (3, [['a.', 'a', 'A']], 2, 'w).casefold()', 'w).casefold().rstrip(".")', 'discard meaningful punctuation'),
    (4, [[2, 3, -2, 4]], [3, 4], 'sorted(occupied)', 'sorted(occupied, reverse=True)', 'reverse seat order'),
    (5, [[['file'], ['file']]], 2, 'isinstance(child, list)', 'isinstance(child, list) and (not child or isinstance(child[0], list))', 'skip folders containing files first'),
    (6, [[[1, -3], [0, 1]]], [1, -3], 'self.score += amount', 'self.score = max(0, self.score + amount)', 'silently clamp a negative score'),
    (7, [[4, 2, 9], 0, 0], [], 'offset + size', 'offset + (size or 1)', 'treat an empty page as one record'),
    (8, ['address,name\nOak,Ada\n'], ['Oak'], 'r["address"]', 'list(r.values())[1]', 'assume fixed column order'),
    (9, [[2, 6, 5, 9], [6, 6]], [2, 5, 9], 'ORDER BY c.id', 'ORDER BY c.id LIMIT 2', 'truncate after two results'),
    (10, [[2, -1, 1]], [0, 2, 1], 'i != -1 and', 'i != -1 and pages[i] != -1 and', 'skip terminal page'),
    (11, [['-8', '+4', '4.5', '0', 'bad']], [2, 4], 'int(text)', 'int(text.replace("+", "!"))', 'reject explicit positive sign'),
    (12, [['file', '--quiet']], 1, 'for token in argv:', 'for token in argv[:-1]:', 'assume final argument is a filename'),
    (13, [[[1, 3], [3, 5]]], 1, 'sorted(events)', 'sorted(events, key=lambda p:(p[0], -p[1]))', 'count arrivals before departures'),
    (14, [4, 4], 0, 'if i != broken:', 'if i != broken or i == height:', 'allow landing on broken destination'),
    (15, [[1, 2], [1, 3]], 2.33, ', 2)', ', 1)', 'round too soon'),
    (16, [[['p', 1], ['q', 3]], [['p', 9], ['q', 7]]], ['p', 'q'], 'in test})', 'in test}, reverse=True)', 'descending patient IDs'),
    (17, [[[1, 0], [0, 0], [0, 0]]], [1], 'not any(col)', 'not any(col) and i < len(activations[0])-1', 'omit last neuron'),
    (18, [['cost', '###', 'item']], 'cost# item', 't[2:]', 't.lstrip("#")', 'remove more than two hashes'),
    (19, [[['X', 80], ['Y', 40]], 0], [], 'chosen[:limit]', 'chosen[:limit] if limit else chosen', 'zero mistaken for no limit'),
    (20, [[4], [4, 2, 3, 2], 0], [], 'len(ran) >= budget', 'budget and len(ran) >= budget', 'ignore zero budget'),
    (21, [1800], 28, 'calendar.monthrange(year, 2)[1]', '29 if year % 4 == 0 else 28', 'miss century exception'),
    (22, [[1, 0, '', 2]], [[1, 0], [2]], 'if part:\n    runs.append(part)', 'if False:\n    runs.append(part)', 'forget final unclosed run'),
]

questions = json.loads(subprocess.check_output([
    'node', '-e', "console.log(JSON.stringify(require('./src/originals.js')()))"
]))
assert [c[0] for c in checks] == list(range(1, 23))
def compile_solution(q, body):
    scope = {}
    exec('def solve(' + q['args'] + '):\n    ' + body.replace('\n', '\n    '), scope)
    return scope['solve']


for q, (topic, args, expected, fragment, fault, why) in zip(questions[:22], checks, strict=True):
    assert q['topic'] == topic and args not in [c['args'] for c in q['cases']], topic
    reference = q['solution']
    assert reference.count(fragment) == 1 and fragment != fault, topic

    right = compile_solution(q, reference)
    wrong = compile_solution(q, reference.replace(fragment, fault))
    sample = q['sample']
    assert right(*copy.deepcopy(args)) == expected, (topic, 'reference')
    assert wrong(*copy.deepcopy(sample['args'])) == sample['expected'], (topic, 'visible example', why)
    assert wrong(*copy.deepcopy(args)) != expected, (topic, 'missed fault', why)
    print(topic, why)
print('All 22 independent boundary cases distinguish a sample-passing mistake.')

# These inputs are intentionally independent of the browser fixture patterns.
# One contract per day in course order. Include empty data, ties and extremes.
transfer = [
    # 11–20
    ([[-2, 0, -2, 1]], [2, 2]),
    ([['a','b','c'],1,8], [['b','c'],['a']]),
    (['aa!'], 'aa!aa'),
    (['  a\tb\n c '], 2),
    ([{'x':0,'y':6},'x','y'],0),
    ([['z','z','x','z']], [0,1,0,2]),
    ([['Amy','AMY','Amy','Amy']],2),
    ([[9,9,9]],-1),
    ([[2,7,12],3],[0,1,6]),
    ([[3,10,0],5],7),
    # 21–30
    ([[]],-1),
    ([[-4,2,-8,100]],10),
    (['AbaC'],2),
    ([['x','x','y','x']],['y','x']),
    ([{'x':1,'y':1},{'x':2,'y':1,'z':2}],['x']),
    ([[2,2,2,2],4],6),
    ([')()(()'],2),
    ([[-3,-3,-3,11],-3],3),
    ([[2,1,2,1],2],0),
    ([[['s','a'],['a','s'],['s','c'],['a','d']],'s',1],['a','c','s']),
    # 31–40
    (['/root/v.1/.hidden.txt'],'/root/v.1/.hidden.thumb.png'),
    (['item,qty\n"say ""hi""",2'],['say "hi"','say "hi"']),
    (['{"ui":{"theme":""}}'],''),
    ([['  +3','3.4','-5','1_000','']], [2,5]),
    ([['2024-02-29','2024-03-02','2024-03-03']],['2024-02-29']),
    ([['a+b c','a+b c']],'tag=a%2Bb+c&tag=a%2Bb+c'),
    ([[[],[1,2]]],0),
    ([['reset','reset',2,'reset',3]],[0,0,2,0,3]),
    ([[5,1,4,4,3,2,1],2],[2,3,4]),
    ([['error',' ERROR : : ','eRror: ok:1','ERROR:   ']],[':','ok:1']),
    # 41–50
    ([['','0','0','','']],[-1,1,2,2,2]),
    ([[100,40],2,60],50),
    ([[0,4,8,12]],4),
    ([[0,9,10,35],10],[2,1,0,1]),
    ([[['x',-4],['x',-11]]],{'x':-4}),
    ([[-5,5]],5),
    ([[-3,-2,-1,0,1],-2,0],[0,0,0.5,1,1]),
    ([[2,6,9,7],2],[7,1]),
    ([['x','x','y'],['y','y']],['x','x']),
    ([['','','0','','','']],3),
    # 51–60
    ([['b','a','b'],['a','b','c']],['a','b']),
    ([[1,5,7,100],[2,6]],4),
    ([4,10,9],0),
    ([[5,0,9],[2,3,9]],0),
    ([[0,0],[7,9]],0),
    ([[-1,0,1],0,1],['reject','review','accept']),
    ([[[0,1],[1,0],[1,0]],9,1],19),
    ([1,2,67],2),
    ([[[3,'x'],[3,'z'],[5,'x']],3],0),
    ([[3,6],[6,8,6]],[0,2,2]),
    # 61–70
    ([[-4,3],[3,4]],0),
    ([[-3,4]],[-0.6,0.8]),
    ([[[0,4,0],[-1,-3,-4]]],[0,2]),
    ([[-9999,-9999],0.25],0.5),
    ([2,-15,3,2],8),
    ([[0,0,0],[-1,1,-1]],-1),
    ([0,[-2,2,10]],0),
    ([[9,8],[[0,0],[]]],[0,8]),
    ([{'z':-2,'x':-2},[]],'x'),
    ([[[1,1],[10,0],[2,1]],0.5],[1,11,2]),
    # 71–80
    (['#A_b#3 ##99 #'],['a_b','3','99']),
    ([{'x':9},['x','y','z','y']],{'x':9,'y':10,'z':11}),
    ([['a','b','b'],{'a':0}],[1,2]),
    ([[['a'],['b','c','d'],['e']]],[['b','c'],['c','d']]),
    ([{'z':2,'a':2},{'q':9}],'a'),
    ([[1,7,1],2],1),
    (['abcdef',4,3,3],[0,1,2]),
    ([[[-2,-1],[-2,0],[-4,0]]],[0,1]),
    ([[2,6,9],[1,3,500],1],5),
    ([{'s':'s'},'s',99],['s']),
    # 81–90
    ([[['a','a','b'],['b'],[],['z']]],['a','z']),
    ([{'x':[3,1,3],'z':[3,1]},['x','z']],[1,3]),
    ([[],[[],['hi']]],[0,1]),
    ([['b','a'],['b'],20],0.5),
    ([[['a',9],['b',1],['a',2],['b',1]],3],['b','a']),
    ([['  ',' first ','','two']],'[1] first\n[2] two'),
    (['{"confidence":true}'],'invalid'),
    ([[3,4,2,3,2],[4]],[3,2]),
    ([[['edit','s'],['read','s'],['edit','s'],['read','s']]],2),
    ([['a','b'],[['b'],['b'],['b','a'],['a']]],[0,2]),
    # 91–100
    ([['  Go!','GO now',' go'],['go']],['unknown','go','go']),
    ([[{}, {'name':'  '},{'name':'x'},{'name':False}]],[2]),
    ([' Abc ',['trim','reverse','bad','upper']],'cbA'),
    ([[['user','a'],['reset',''],['reset','']]],[]),
    ([{'a':[],'b':['a'],'c':['b']},[]],['a']),
    ([[500,500,500,500,200,501],3],[1,2,3,3]),
    ([[['use','x'],['grant','x'],['use','x'],['use','x']]],['deny','allow','deny']),
    ([['start','start','finish']],1),
    ([[['end','a'],['start','a'],['start','z']]],['a','z']),
    ([['a','a','b','z'],{'b':'bee','z':'last'},2],['bee']),
]
for day, (q,(args,expected)) in enumerate(zip(questions[22:],transfer,strict=True),11):
    assert q['id'] == day + 8652 and args not in [c['args'] for c in q['cases']], day
    actual = compile_solution(q, q['solution'])(*copy.deepcopy(args))
    assert actual == expected, (day,actual,expected)
print('90 independent transfer examples passed.')
