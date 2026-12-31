// Keep variable binding and grading machinery out of the learner's editor.
(() => {
    const notes = {
        2: 'A variable gives a value a name. PyGround sets name for you. For example, when name is "Ada", print(name) displays Ada. Put words you want to keep inside quotes and leave the variable outside them. Use + to join the pieces.',
        3: 'A variable can hold a number. Python uses * for multiplication. For example, print(minutes * 2) displays twice the number of minutes.',
        7: 'Check temperatures in order with if, elif and else. Only the first matching branch runs. Print one label inside that branch.',
        9: 'Start a running total at zero. A for loop visits each deposit. Add the amount with total += amount inside the loop. Print the total once after the loop, without indentation.',
        19: 'A function names a calculation you want to reuse. In def fahrenheit(c): the name is fahrenheit and c holds one input. Indent the calculation under that line. Use return to send one converted value back. Call the function for each reading in values, then print the complete list.',
        21: 'enumerate(items) gives you an index and a value together. Record the first matching index and stop the loop with break. Print the index after the loop.',
        84: 'Number the results starting from one. Stop at the first match with break, then print the reciprocal rank. Keep the score at zero if nothing matches.'
    };
    const solutions = {
        'Even or odd': "if number % 2 == 0:\n    print('even')\nelse:\n    print('odd')",
        'Temperature signal': "if degrees < 10:\n    print('cold')\nelif degrees < 25:\n    print('warm')\nelse:\n    print('hot')",
        'Packing list': "if items:\n    print(items[0])\nelse:\n    print('empty')",
        'Café till': "bill = round(sum(prices), 2)\nif cash < bill:\n    print('short')\nelse:\n    print(round(cash - bill, 2))",
        'First match': 'answer = -1\nfor index, item in enumerate(items):\n    if item == target:\n        answer = index\n        break\nprint(answer)',
        'Pair finder': 'seen = set()\nfound = False\nfor value in values:\n    if target - value in seen:\n        found = True\n        break\n    seen.add(value)\nprint(found)',
        'Balanced brackets': "depth = 0\nfor ch in text:\n    depth += 1 if ch == '(' else -1\n    if depth < 0:\n        break\nprint(depth == 0)",
        'Graceful parsing': 'try:\n    print(int(text))\nexcept ValueError:\n    print(None)',
        'Perceptron update': 'score = sum(w*v for w,v in zip(weights,x))\nif label*score <= 0:\n    weights = [w+label*v for w,v in zip(weights,x)]\nprint(weights)',
        'Reciprocal rank': 'score = 0\nfor rank, doc in enumerate(ranked_ids, 1):\n    if doc in relevant:\n        score = 1/rank\n        break\nprint(score)',
        'Read structured output': "import json\ntry:\n    obj = json.loads(body)\nexcept ValueError:\n    obj = None\nif isinstance(obj, dict) and isinstance(obj.get('answer'), str):\n    print(obj['answer'])\nelse:\n    print(None)",
        'Plan dependencies': "done = set()\nvalid = True\nfor step in plan:\n    if not set(step['needs']).issubset(done):\n        valid = False\n        break\n    done.add(step['id'])\nprint(valid)",
        'Retry budget': "attempts = 0\nok = False\nfor success in outcomes[:limit]:\n    attempts += 1\n    if success:\n        ok = True\n        break\nprint({'attempts': attempts, 'ok': ok})"
    };
    function answer(d){
        if(d.id===1)return d.solution;
        const title=d.title.replace(/^Project · /,'');
        if(Object.hasOwn(solutions,title))return solutions[title];
        if(title==='Route planner')return 'answer = -1\n'+d.solution.replace('return distance','answer = distance\n        break').replace('return -1','print(answer)');
        const source=d.solution.trimEnd();
        const lines=source.split('\n');
        const final=lines.pop();
        // Standalone programs have one generated final expression. Inner
        // functions keep their own returns without an extra wrapper.
        if(!d.requiresFunction && /^return /.test(final) && (d.standalone || d.id===19 || !lines.some(line=>/^\s*return\b/.test(line)))){
            return [...lines,'print('+final.slice(7)+')'].join('\n');
        }
        // Some advanced question references use early exits or nested helper functions.
        return 'def calculate('+d.args+'):\n'+source.split('\n').map(s=>'    '+s).join('\n')+'\n\nprint(calculate('+d.args+'))';
    }
    function start(d){
        if(d.standalone && d.starter)return d.starter;
        if(d.id===1)return '# Change the message inside the quotes.\nprint("Hi!")\n';
        if(d.id===2)return '# PyGround supplies name. Add a greeting to the output.\nprint(name)\n';
        if(d.id===19)return '# Convert one reading, then print the list of converted values.\ndef fahrenheit(c):\n    pass\n\n';
        return '# Given: '+d.args+'\n# Write your code here and print the answer.\n';
    }
    const legacy=code=>/^def\s+solve\s*\(/m.test(code||'');
    const raw=call=>call.startsWith('solve(')&&call.endsWith(')')?call.slice(6,-1):call;
    const display=(d,call)=>d.id===1?call:d.args+' = '+raw(call);
    // Legacy task text participates in the stable exercise identity. Keep editorial
    // changes here so that challenge pages and blind reviews use the same wording.
    const prompts = {
        3: 'The variable minutes holds a whole number of minutes, which can be negative, zero or positive. Print the equivalent number of seconds, keeping the sign.',
        11: 'Print one Python list of all scores greater than or equal to 60. Keep duplicates and the original order. Print [] if none qualify.',
        27: 'Print True if every opening parenthesis has a matching close and no close appears before its opener. Otherwise print False. The empty string is balanced. Only ( and ) occur.',
        30: 'Each key in graph lists the stops you can reach directly from it. Edges are directed. A missing key has no outgoing edges. Print the fewest edges from start to goal, 0 if they are equal, or -1 if no route exists.',
        39: 'Each row is [name, score]. Use in-memory SQLite to select scores at least minimum. Print a list of the matching names, retaining duplicates in ascending case-sensitive binary order.',
        45: 'Each record has region and sales keys. Print one dictionary mapping each region to its total sales. Print {} for no records.',
        50: "Ignore None readings. Print one dictionary with keys 'count', 'mean' and 'peak' for the number, arithmetic mean and maximum of the remaining readings. With no valid readings print {'count': 0, 'mean': None, 'peak': None}.",
        58: 'Print [precision, recall] using tp / (tp + fp) and tp / (tp + fn), respectively. If either denominator is zero, use 0 for that metric.',
        75: 'Print the most frequent successor of current in transitions. For a tie choose the smallest token in Python string order (case-sensitive Unicode code points). Print None if current is missing or has no successors.',
        87: "Parse body as JSON. If it is an object with a string field named 'answer', print that string, including an empty string. Ignore extra fields. Print None for malformed JSON or any other shape.",
        99: "Each event has tool, ok and ms fields. Print one dictionary with keys 'calls' for the number of events, 'failures' for the number with ok equal to False and 'total_ms' for the sum of all durations, including failed calls. Empty input gives three zeros.",
        101: 'Print [n // divisor, n % divisor] using Python floor division. The nonzero remainder has the sign of divisor. The divisor is never zero.',
        119: 'Start with the balance start. Apply the annual decimal rate once per year for the given number of years. Print the final balance rounded with Python round to two decimal places. Do not round between years.',
        139: 'Print the length of the longest consecutive run of strictly positive values, or 0 if there is no such run.',
        201: "Print one list of strings for 1 through n inclusive. Use 'FizzBuzz' for multiples of 15, 'Fizz' for other multiples of 3, 'Buzz' for other multiples of 5 and the decimal string otherwise.",
        305: 'Print all zero-based starting indices of the nonempty substring, in ascending order. Include overlapping matches.',
        407: 'Print one dictionary containing all keys from defaults and overrides. For a shared key use the value in overrides.',
        409: 'Print a dictionary mapping each distinct string value to a sorted list of all keys having that value.',
        413: 'Print [row, column, value] lists for nonzero cells in row-major order. Both indices start at zero.',
        417: 'For each occurrence in right, remove one matching value from left if present. Print the remaining values in ascending order, retaining repeats.',
        509: "Starting from value, apply the names in operations in list order. Each 'inc' adds one, 'double' doubles and 'neg' reverses the sign. Print the final number.",
        529: 'Use caching to compute the Fibonacci number at index n. The sequence starts at indices 0 and 1 with 0 and 1. Each later number is the sum of the previous two. Print the number at n.',
        901: 'Rows are [name, age]. Use SQLite to select ages at least minimum. Print a list of names in ascending case-sensitive binary order, keeping duplicate matches.',
        1111: 'Each row is [input, expected]. Print a list of zero-based indices where abs(input) differs from expected, in input order.',
        1113: 'Use unittest.mock.Mock to look up keys in values in order, using None for missing keys. Print [list of results, list of keys requested], including repeats.',
        1209: 'Compare first and second as dotted sequences of nonnegative integers. Treat missing trailing components as zeros. Print -1 if first is smaller, 0 for equality and 1 if first is larger.',
        1309: 'One worker is free at time zero. Process jobs in order of nondecreasing arrivals, taking the corresponding lengths. Print each start time minus its arrival as one list in input order.',
        1333: 'Workers are numbered from zero and all jobs arrive at minute zero. Assign durations in list order to the earliest free worker, choosing the lowest worker ID on ties. Print a list of [worker ID, start, finish] rows in job order.',
        1430: 'Print True if the delimiters (), [] and {} are properly paired and nested, otherwise False. The empty string is valid. There are no other characters.',
        1543: 'Print the population covariance of aligned nonempty lists a and b. Average the products (x - mean of a) * (y - mean of b) over aligned pairs.',
        1715: 'Print a list of discounted reward totals in original order. Each total equals the current reward plus discount times the next total. Use zero beyond the final position.',
        1809: 'Print [input_ids, target_ids] as two lists. The first excludes the last token and the second excludes the first. For fewer than two tokens print [[], []].',
        1907: 'Print the fraction of distinct relevant IDs found among the first k results. Count each relevant ID once. Divide by the total number of distinct relevant IDs, or print 0 when there are none.',
        2011: 'Print a list of tool names in the longest affordable prefix of plan. Subtract each cost from budget. Stop before the first unknown or unaffordable tool.',
        2017: 'Each step has id and needs fields. Print the ID of the first step in plan order whose ID is not in done and whose prerequisites are all in done. Print None if no step qualifies.',
        2111: 'Print end minus start in seconds, accounting for the numeric offsets in the ISO timestamps. The result can be negative.',
        2113: 'Print [ISO week-year, ISO week number, ISO weekday]. Monday is 1 and Sunday is 7.',
        2209: 'Print [row, column, value] lists in row-major order, indexing from zero. Rows may have different lengths. Skip None and keep zero.',
        2240: 'Print a list of [start, end] angles for consecutive sectors, beginning at zero degrees and increasing in input order. Divide 360 degrees in proportion to the nonnegative values. Print [] when the sum is zero.'
    };
    function contract(d){
        const cases=d.cases||[];
        const kind=x=>x===null?'None':Array.isArray(x)?'list':
            ({object:'dictionary',boolean:'boolean',string:'string',number:'number'})[typeof x];
        const types=values=>[...new Set(values.map(kind))].join(' or ');
        const inputs=d.args.split(',').map(s=>s.trim()).filter(Boolean).map((name,i)=>
            name+' ('+types(cases.map(c=>c.args[i]))+')');
        return {inputs,output:types(cases.map(c=>c.expected))};
    }
    function view(d){
        if(d.id===1)return d;
        const sample=d.sample??d.cases[0];
        return {id:d.id,args:d.args,topic:d.topic,title:d.title,solution:d.solution,
            standalone:d.standalone,requiresFunction:d.requiresFunction,starter:d.starter,
            lesson:notes[d.id]||d.lesson.replace(/\bReturn\b/g,'Print').replace(/\breturn\b/g,'print'),
            task:prompts[d.id]??(d.standalone||d.actions||d.authored?d.task:(d.id===19?'Define fahrenheit(c). ':'')+d.task.replace(/\bReturn\b/g,'Print').replace(/\breturn\b/g,'print')),
            sample:{...sample,call:display(d,sample.call)}};
    }
    function wrap(d,code){
        // Grade printed Python values with the existing numeric tolerance and collection checks.
        return `def solve(*values):
    import contextlib, io, copy
    stream = io.StringIO()
    printed = []
    def emit(*parts, **options):
        print(*parts, **options)
        if not options and len(parts) == 1:
            printed.append(copy.deepcopy(parts[0]))
    scope = dict(zip(${JSON.stringify(d.args.split(',').map(x=>x.trim()))}, values))
    scope.update(__name__="__main__", print=emit)
    with contextlib.redirect_stdout(stream):
        exec(compile(${JSON.stringify(code)}, "practice.py", "exec"), scope)
    text = stream.getvalue()
    if not text:
        raise ValueError("No output. Use print() to display the answer.")
    if len(printed)==1 and text==str(printed[0])+"\\n":
        return printed[0]
    return text.removesuffix("\\n")`;
    }
    window.programs={answer,start,legacy,raw,display,view,wrap,contract};
})();
