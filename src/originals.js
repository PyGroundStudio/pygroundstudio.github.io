// Stable IDs 8641–8752. These prompts test a specific decision in each subject.
// Each fixture builder is a separate oracle from the Python shown to students.
function originalTasks() {
    const tasks=[];
    function add(topic,difficulty,title,args,task,lesson,solution,fixture){
        const id=8641+tasks.length;
        const number=200-tasks.filter(q=>q.topic===topic).length;
        const cases=Array.from({length:50},(_,n)=>{
            const [values,expected]=fixture(n);
            return {args:values,expected};
        });
        const sample={...cases[7],call:'solve('+cases[7].args.map(x=>JSON.stringify(x)).join(', ')+')',expected_text:JSON.stringify(cases[7].expected)};
        tasks.push({id,canonical:id,topic,number,authored:true,title,difficulty,args,lesson,task,solution,cases,sample,caseCount:cases.length});
    }
    add(1,'Easy','Pay for started hours','minutes',
        'The first 15 minutes of parking are free. Subtract them first, then charge 30 rupees for each started 60-minute block of the remaining time. A stay of 75 minutes costs 30 rupees and 76 costs 60. Print the fee for a nonnegative whole number of minutes.',
        'Sketch the free interval and the first paid interval. A single minute over either boundary starts another block. Adding 59 before dividing by 60 rounds a positive minute count up.',
        'paid = max(0, minutes - 15)\nreturn ((paid + 59) // 60) * 30',
        n=>{const m=[0,1,14,15,16,74,75,76][n]??(n*11);return [[m],30*Math.ceil(Math.max(0,m-15)/60)]});
    add(2,'Easy','First overflow in a lift','capacity, weights',
        'Passengers board in order. Print the one-based passenger number that first takes total weight above capacity. Print 0 if everyone fits. Exact capacity is allowed.',
        'Update the running weight before making the decision. Stop when someone first exceeds the limit. A later passenger cannot move ahead in line.',
        'load = 0\nanswer = 0\nfor i, weight in enumerate(weights, 1):\n    load += weight\n    if load > capacity:\n        answer = i\n        break\nreturn answer',
        n=>{const c=n*4;return [[c,[20,40,60,50]],[20,60,120,170].findIndex(w=>w>c)+1]});
    add(3,'Medium','Same letters, different keyboards','words',
        'Count distinct words after Unicode NFC normalization and case folding. Treat a composed accent and its decomposed spelling as the same word. Preserve punctuation.',
        'Unicode can store a letter and accent as two code points. Normalize before comparing. Case folding also handles upper and lowercase spellings such as SS and ß.',
        'import unicodedata\nreturn len({unicodedata.normalize("NFC", w).casefold() for w in words})',
        n=>[[['Café'+n,'CAFÉ'+n,'Straße','STRASSE',n%2?'CAFE'+n:'café'+n,...(n%3?[]:['!'])]],2+n%2+Number(n%3===0)]);
    add(4,'Medium','Undo a duplicate booking','events',
        'Each event is a nonzero integer. A positive number reserves that seat. A negative number cancels the seat with the corresponding absolute number. Ignore duplicate reservations and unknown cancellations. Print a sorted list of occupied seat numbers.',
        'A set represents occupancy directly. Discard is useful when cancellation is allowed even if the seat is already free.',
        'occupied = set()\nfor e in events:\n    if e > 0:\n        occupied.add(e)\n    else:\n        occupied.discard(-e)\nreturn sorted(occupied)',
        n=>{const s=n+2;return [[[s,s,1,-99,n%2?-s:-1,...(n%3?[]:[1])]],n%2?[1]:n%3?[s]:[1,s]]});
    add(5,'Medium','Count nested folders','tree',
        'The root is a list. Each nested list represents one folder and each string represents a file. Print the total number of folders below the root, including empty ones.',
        'For each child folder count one for the folder itself and then count its descendants. An empty list has no descendants but still counts as a child.',
        'def below(node):\n    return sum(1 + below(child) for child in node if isinstance(child, list))\nreturn below(tree)',
        n=>{let branch=[];for(let i=0;i<n%6;i++)branch=[branch];return [[[String(n),branch,...Array.from({length:n%4},()=>[])]],1+n%6+n%4]});
    add(6,'Medium','Independent scoreboards','moves',
        'Create a Scoreboard class with a score initially zero and an add method. Each move holds a board index, 0 or 1, and a change. Print the final pair of scores as a list.',
        'Store the total on each instance. Creating two references to the same instance would make both displays change together. The grader checks the resulting scores.',
        'class Scoreboard:\n    def __init__(self):\n        self.score = 0\n    def add(self, amount):\n        self.score += amount\nboards = [Scoreboard(), Scoreboard()]\nfor i, amount in moves:\n    boards[i].add(amount)\nreturn [b.score for b in boards]',
        n=>[[[[0,n],[1,4],[0,-1],[1,n%7]]],[n-1,4+n%7]]);
    add(7,'Medium','Take a page from a stream','records, offset, size',
        'Build an iterator over records. Skip offset items and print up to size further items in a list. Both counts are nonnegative. Practice taking a bounded slice without looking up positions.',
        'islice uses an exclusive stop position, not a length. The iterator may run out before the end of the requested page.',
        'from itertools import islice\nreturn list(islice(iter(records), offset, offset + size))',
        n=>{let a=[n,n+1,n+2,n+3];return [[a,n%6,n%5],a.slice(n%6,n%6+n%5)]});
    add(8,'Medium','Read a quoted address','csv_text',
        'Read CSV text with a header containing name and address. Print the addresses in row order. Preserve quoted commas and doubled quotes inside a field.',
        'A delimiter inside a quoted field belongs to the field. Feed a text stream to DictReader so column names and escaped characters survive parsing.',
        'import csv, io\nreturn [r["address"] for r in csv.DictReader(io.StringIO(csv_text))]',
        n=>[['name,address\nJo,"'+n+', East"\nLi,"Flat ""B"""\n'],[n+', East','Flat "B"']]);
    add(9,'Hard','Find customers without orders','customers, orders',
        'The customers list contains distinct integer IDs. The orders list contains customer IDs and may repeat. Use in-memory SQLite to print a sorted list of customer IDs with no orders.',
        'A left join keeps unmatched customers. After joining, select only rows where the order side has a missing ID. Sorting must be explicit.',
        'import sqlite3\ndb = sqlite3.connect(":memory:")\ndb.execute("CREATE TABLE c (id INTEGER)")\ndb.execute("CREATE TABLE o (id INTEGER)")\ndb.executemany("INSERT INTO c VALUES (?)", [(i,) for i in customers])\ndb.executemany("INSERT INTO o VALUES (?)", [(i,) for i in orders])\nmissing = [r[0] for r in db.execute("SELECT c.id FROM c LEFT JOIN o ON c.id=o.id WHERE o.id IS NULL ORDER BY c.id")]\ndb.close()\nreturn missing',
        n=>[[[n+2,n,n+1],n%2?[n+1,n+1]:[]],n%2?[n,n+2]:[n,n+1,n+2]]);
    add(10,'Medium','Follow a cursor once','pages',
        'Each list entry is the next page index. Start at index 0 and stop at -1 or before visiting an index twice. Print the visited indices in order. Pages is nonempty and all indices are valid or -1.',
        'A repeated cursor signals a cycle even when it points back to the first page. Store the visit before following the link.',
        'seen = set()\npath = []\ni = 0\nwhile i != -1 and i not in seen:\n    path.append(i)\n    seen.add(i)\n    i = pages[i]\nreturn path',
        n=>{const a=Array.from({length:n+1},(_,i)=>i);return [[a.slice(1).concat(n%2?0:-1)],a]});
    add(11,'Easy','Keep malformed readings visible','readings',
        'Convert each text reading to an integer. Print the zero-based positions that raise ValueError. Leading spaces and negative integers are valid.',
        'Attempt the actual conversion. A digits-only test would incorrectly reject a leading minus sign. Catch the expected conversion error next to the failing operation.',
        'bad = []\nfor i, text in enumerate(readings):\n    try:\n        int(text)\n    except ValueError:\n        bad.append(i)\nreturn bad',
        n=>[[[String(n),' -3 ',n%2?'3.5':' 4','',n%3?'!':'0']],[...(n%2?[2]:[]),3,...(n%3?[4]:[])]]);
    add(12,'Medium','Read flags before the terminator','argv',
        'Count exact --quiet flags before the first standalone -- argument. Ignore everything after that marker and arguments such as --quietly. Print the count.',
        'Command-line tools use a standalone double dash to end option parsing. Work with whole argument tokens so similar names remain distinct.',
        'count = 0\nfor token in argv:\n    if token == "--":\n        break\n    if token == "--quiet":\n        count += 1\nreturn count',
        n=>[[[String(n),'--quietly',...Array(n%5).fill('--quiet'),...(n%2?['--','--quiet']:[])]],n%5]);
    add(13,'Hard','Peak meeting rooms','slots',
        'Each meeting has start < end and occupies [start, end) in minutes. A room becomes available at the end time. Print the minimum number of rooms needed.',
        'Turn each interval into an arrival and a departure. At equal times process departures first. Track the highest occupancy during the sweep.',
        'events = []\nfor a,b in slots:\n    events.extend([(a,1),(b,-1)])\nused = peak = 0\nfor _, change in sorted(events):\n    used += change\n    peak = max(peak, used)\nreturn peak',
        n=>{let a=[[0,5],[5,10],[n,n+2],[n%8,n%8+1]];return [[a],Math.max(...a.map(([t])=>a.filter(([s,e])=>s<=t&&t<e).length))]});
    add(14,'Hard','Count routes around a broken step','height, broken',
        'From step zero, climb one or two steps at a time. Never land on the broken step, even as the destination. Print the number of ordered step sequences reaching height. Taking one then two differs from taking two then one.',
        'Every route into a step comes from one of two earlier positions. Start with one route at zero and give a blocked position zero routes.',
        'ways = [1] + [0]*height\nfor i in range(1,height+1):\n    if i != broken:\n        ways[i] = ways[i-1] + (ways[i-2] if i>=2 else 0)\nreturn ways[height]',
        n=>{let h=5+n%10,b=1+Math.floor(n/10);const walk=i=>i===b||i>h?0:i===h?1:walk(i+1)+walk(i+2);return [[h,b],walk(0)]});
    add(15,'Medium','Combine two survey means','sizes, means',
        'Two surveys report their sample sizes and means in matching order. Print the combined mean rounded to two decimal places. Sizes are positive.',
        'Each mean represents a total divided by its group size. Rebuild both totals before dividing by the combined size. Equal weights are only justified for equally large surveys.',
        'return round(sum(n*x for n,x in zip(sizes,means))/sum(sizes), 2)',
        n=>{let a=1+n%4;return [[[a,5-a],[n,10]],(a*n+(5-a)*10)/5]});
    add(16,'Hard','Detect a split leak','train, test',
        'Each row contains a patient ID and a visit ID. Print sorted distinct patient IDs seen in both splits, even when the visit IDs differ.',
        'A model may recognize a person from an earlier visit. Compare patient identities across partitions, ignoring visit identifiers and repeated visits.',
        'return sorted({r[0] for r in train} & {r[0] for r in test})',
        n=>[[[[n,1],[n+1,2]],[[n+2,1],[n+n%3,3],[n+1,4]]],n%3?[n+1]:[n,n+1]]);
    add(17,'Medium','Count inactive neurons','activations',
        'Each row is one example and each column is a neuron after ReLU. Print zero-based indices of columns that are zero for every example. Rows have equal length and values are nonnegative.',
        'The question concerns a unit over the whole batch. Transpose with zip before checking whether a column ever fires.',
        'return [i for i,col in enumerate(zip(*activations)) if not any(col)]',
        n=>[[[[n,0,0],[0,n%2,0],[1,0,n%3]]],[...(n%2?[]:[1]),...(n%3?[]:[2])]]);
    add(18,'Medium','Decode a subword stream','tokens',
        'Join tokens beginning with ## to the previous word after removing exactly two hash marks. Other tokens start new words. Print one string with spaces between words. The first token is a whole word.',
        'Reconstruct a word before inserting separators. A continuation can extend a word that already contains another continuation.',
        'words = []\nfor t in tokens:\n    if t.startswith("##"):\n        words[-1] += t[2:]\n    else:\n        words.append(t)\nreturn " ".join(words)',
        n=>[[['re','##ad',...(n%2?['##ing']:[]),'book','##'+n]],(n%2?'reading':'read')+' book'+n]);
    add(19,'Hard','Choose evidence from different sources','ranked, limit',
        'Ranked rows contain source and chunk IDs. Print at most limit chunk IDs using the highest-ranked chunk per source. Keep rank order. A limit of zero selects nothing.',
        'Filter by source before applying the limit. Slicing the raw ranking first can leave several places occupied by the same source.',
        'seen = set()\nchosen = []\nfor source,chunk in ranked:\n    if source not in seen:\n        chosen.append(chunk)\n        seen.add(source)\nreturn chosen[:limit]',
        n=>[[[['A',n],['A',n+1],['C',n+2],['B',n+3]],n%5],[n,n+2,n+3].slice(0,n%5)]);
    add(20,'Hard','Resume a tool queue','completed, queue, budget',
        'Print the IDs of newly executed calls. Skip completed IDs and duplicate requests. Only a new execution consumes one budget unit. Preserve queue order.',
        'Record each new ID as soon as you spend a unit. A retry with that same ID must not consume another unit or produce a second result.',
        'seen = set(completed)\nran = []\nfor call in queue:\n    if len(ran) >= budget:\n        break\n    if call not in seen:\n        seen.add(call)\n        ran.append(call)\nreturn ran',
        n=>[[[n],[n,n+2,n+2,n+1,n+3],n%5],[n+2,n+1,n+3].slice(0,n%5)]);
    add(21,'Easy','February closing date','year',
        'Print the last day number of February in the given Gregorian year. Include years divisible by 100 and 400.',
        'The calendar module accounts for century rules. Its monthrange result contains the first weekday and the number of days. Choose the latter.',
        'import calendar\nreturn calendar.monthrange(year, 2)[1]',
        n=>{const y=[1900,2000,2100,2400][n]??(2000+n);return [[y],new Date(Date.UTC(y,2,0)).getUTCDate()]});
    add(22,'Medium','Separate lines at missing points','values',
        'A chart must not draw across a gap. Each blank string marks missing data. Print the consecutive nonempty runs of numeric values as a list of lists. Keep zero and omit empty runs.',
        'Close the open line when a gap arrives. Flush one final run at the end even if no gap follows the last observation.',
        'runs = []\npart = []\nfor v in values:\n    if v == "":\n        if part:\n            runs.append(part)\n        part = []\n    else:\n        part.append(v)\nif part:\n    runs.append(part)\nreturn runs',
        n=>[[['',n,0,'','',n+1,...(n%2?['']:[2])]],[[n,0],n%2?[n+1]:[n+1,2]]]);
    // The next 90 tasks follow Days 11 to 100. Append to preserve saved IDs.
    const seq=(n,size=n%8)=>Array.from({length:size},(_,i)=>((n+3)*(i+1)%17)-7);
    const word=n=>'id'+n;
    // Day 11
    add(2, "Easy", "Refund magnitudes", "changes", "Print the size of each negative transaction as a positive number in original order. Ignore all other changes.", "First decide which amounts are refunds. Subtract each selected amount from zero before appending it.", "refunds = []\nfor x in changes:\n    if x < 0:\n        refunds.append(0 - x)\nreturn refunds",
        n=>{const a=[n-24,...seq(n)];return [[a],a.filter(v=>v<0).map(Math.abs)]});
    // Day 12
    add(4, "Easy", "Retrieve a tray", "line, start, size", "Print a list of two lists. First show up to size items from zero-based start. Then show everything left in the original order. Start and size are nonnegative.", "Mark the beginning and end of the tray with two cuts. The middle is the selection. Join the pieces on either side with plus.", "stop = start + size\nreturn [line[start:stop], line[:start] + line[stop:]]",
        n=>{const a=[n,...seq(n)],i=n%5,k=n%4,b=a.splice(i,k);return [[[n,...seq(n)],i,k],[b,a]]});
    // Day 13
    add(3, "Easy", "Unfold a paper strip", "half", "A nonempty strip folds through its final character. Print the full symmetric strip, using that center character only once.", "The center belongs to the original half. Slice it off the copy before reversing the remaining characters.", "return half + half[:-1][::-1]",
        n=>{const s=n<10?String(n):word(n);return [[s],s+[...s].reverse().slice(1).join('')]});
    // Day 14
    add(3, "Easy", "Spaces in a caption", "caption", "Print how many spaces would remain between words if every run of whitespace became one space and the ends were trimmed.", "Place a mark between adjacent words. Three words have two gaps. Empty text needs a separate check.", "words = caption.split()\ngaps = 0\nif words:\n    gaps = len(words) - 1\nreturn gaps",
        n=>{let s=n?'   '+(word(n)+'  ').repeat(n%5+1):'';return [[s],n%5]});
    // Day 15
    add(4, "Easy", "Substitute stock", "stock, first, backup", "Print the quantity for first. Use backup only when first is absent. If both are missing print zero.", "A listed zero means sold out. A default can itself be the result of another lookup.", "return stock.get(first, stock.get(backup, 0))",
        n=>{const a=n%3?{b:n+1}:{},s=n%2?{...a,a:n%5}:a;return [[s, 'a',n%3?'b':word(n)],s.a??s.b??0]});
    // Day 16
    add(4, "Medium", "Number ticket reprints", "tickets", "Print the number of earlier appearances of each ticket at the moment it is scanned.", "Write the old count into the output before increasing it. For two scans of A the answers are zero then one.", "seen = {}\nout = []\nfor t in tickets:\n    out.append(seen.get(t, 0))\n    seen[t] = seen.get(t, 0) + 1\nreturn out",
        n=>{const a=[n,...seq(n).map(x=>Math.abs(x)%3),n];return [[a],a.map((x,i)=>a.slice(0,i).filter(y=>y===x).length)]});
    // Day 17
    add(4, "Easy", "Spare badges", "badges", "Each item in badges is the name on one printed badge. Print how many copies are unused after keeping one badge per distinct name. Names are case-sensitive.", "Count all printed badges and subtract one per distinct name. No ordering of the set is needed.", "return len(badges) - len(set(badges))",
        n=>{const a=[word(n),...Array(n%6).fill('Jo'),'jo'];return [[a],Math.max(0,n%6-1)]});
    // Day 18
    add(4, "Easy", "Second distinct bid", "bids", "Print the second highest distinct bid or minus one if fewer than two different amounts were offered.", "Deduplicate before ranking. Check the length before reading index one so a tie for first cannot occupy both places.", "order = sorted(set(bids), reverse=True)\nresult = -1\nif len(order) >= 2:\n    result = order[1]\nreturn result",
        n=>{const a=[100+n,100+n,...seq(n).map(Math.abs)];return [[a],Math.max(-1,...a.slice(2))]});
    // Day 19
    add(5, "Medium", "Apply a voucher twice", "prices, discount", "Each voucher reduces a price by discount without going below zero. Print prices after two successive vouchers.", "Write one function that handles the floor. Feed its result to the same function again. A nested call runs from inside out.", "def redeem(price):\n    reduced = price - discount\n    if reduced < 0:\n        return 0\n    return reduced\nreturn [redeem(redeem(p)) for p in prices]",
        n=>{const a=[n,0,6,11],d=n%9;return [[a,d],a.map(v=>Math.max(0,v-2*d))]});
    // Day 20
    add(2, "Medium", "Make up study time", "minutes, goal", "Print the total minutes needed to bring each short day up to goal. Extra time on one day cannot cover another.", "Picture each day as its own account. Add a deficit only when the day falls short. A surplus contributes zero.", "missing = 0\nfor x in minutes:\n    if x < goal:\n        missing += goal - x\nreturn missing",
        n=>{const a=[n,...seq(n).map(Math.abs)],g=n%14;return [[a,g],a.reduce((t,x)=>t+Math.max(g-x,0),0)]});
    // Day 21
    add(14, "Easy", "First broken sequence", "ids", "Print the first zero-based index whose integer is not one larger than the previous integer. Print minus one for an unbroken sequence.", "Index zero has no predecessor. For each later index compare the current ID with the value immediately to its left.", "bad = -1\nfor i, x in enumerate(ids):\n    if i > 0 and x != ids[i-1]+1:\n        bad = i\n        break\nreturn bad",
        n=>{const a=Array.from({length:1+n%8},(_,i)=>n+i+(i>n%3?2:0));return [[a],a.findIndex((x,i)=>x!==n+i)]});
    // Day 22
    add(14, "Medium", "Cash needed at opening", "moves", "Print the smallest nonnegative opening balance that prevents the running balance from ever going negative.", "Start at zero and track the deepest deficit. A later deposit cannot repair an earlier overdraft in this calculation.", "balance = 0\nneeded = 0\nfor delta in moves:\n    balance += delta\n    if balance < -needed:\n        needed = -balance\nreturn needed",
        n=>{const a=[n-25,...seq(n)];return [[a],Math.max(0,...a.map((_,i)=>-a.slice(0,i+1).reduce((x,y)=>x+y,0)))]});
    // Day 23
    add(3, "Medium", "Mirror repair count", "text", "Ignoring case, print the fewest character replacements needed to make this ASCII string a palindrome.", "Each mismatched pair needs one edit. Compare only the first half with its reflection so no pair is counted twice.", "s = text.casefold()\nreturn sum(s[i] != s[-1-i] for i in range(len(s)//2))",
        n=>{const a=word(n),b=n%2?'DI':'xy';return [[a+b],(n%2?0:2)+(n>=10&&n%11?1:0)]});
    // Day 24
    add(4, "Medium", "Keep final edits", "edits", "Print distinct file names in order of their last edits, earliest last edit first.", "Read backwards so the first visit you see is the final edit. After removing duplicates restore chronological order.", "return list(dict.fromkeys(edits[::-1]))[::-1]",
        n=>{const a=['a',word(n),'b',...seq(n).map(x=>x>0?'a':'b')];return [[a],a.filter((v,i)=>a.lastIndexOf(v)===i)]});
    // Day 25
    add(4, "Medium", "Conflicting guest assignments", "left, right", "Each dictionary assigns guest names to tables. Print sorted names present in both dictionaries but assigned different tables.", "Intersect the keys to find shared guests first. For each common name compare its two table numbers before keeping it.", "common = set(left) & set(right)\nreturn sorted(name for name in common if left[name] != right[name])",
        n=>{const a=word(n);return [[{[a]:n,b:1,c:2},{[a]:n%5,b:n%2,d:2}],[...(n%2?[]:['b']),...(n>=5?[a]:[])]]});
    // Day 26
    add(14, "Medium", "Count target pairs", "values, target", "Print how many index pairs i less than j add up to target. Count different positions separately.", "A set loses repeated partners. Track frequencies and count earlier complements before adding the current value.", "freq = {}\npairs = 0\nfor v in values:\n    pairs += freq.get(target-v, 0)\n    freq[v] = freq.get(v, 0) + 1\nreturn pairs",
        n=>{const a=[n,1,1,...seq(n)],t=n%7;return [[a,t],a.reduce((s,x,i)=>s+a.slice(i+1).filter(y=>x+y===t).length,0)]});
    // Day 27
    add(14, "Medium", "Extra brackets needed", "text", "Print the fewest individual parentheses to insert anywhere to balance the given parentheses string.", "A close with no open needs a new opener immediately. After scanning, every unused opener needs one closer.", "depth = 0\nextra = 0\nfor ch in text:\n    if ch == '(':\n        depth += 1\n    elif depth:\n        depth -= 1\n    else:\n        extra += 1\nreturn depth + extra",
        n=>{const s=')'.repeat(n%5)+'()'.repeat(n)+'('.repeat(n%3);return [[s],n%5+n%3]});
    // Day 28
    add(14, "Medium", "Upper seat boundary", "scores, cutoff", "Print the number of scores at or below cutoff in an ascending list. Aim to halve the search interval each step.", "Search for the first value strictly greater than the cutoff. Its index equals the length of the qualifying prefix.", "lo, hi = 0, len(scores)\nwhile lo < hi:\n    mid = (lo+hi)//2\n    if scores[mid] <= cutoff:\n        lo = mid+1\n    else:\n        hi = mid\nreturn lo",
        n=>{const a=[n,n,...seq(n)].sort((x,y)=>x-y),k=n%2?n:4;return [[a,k],a.filter(x=>x<=k).length]});
    // Day 29
    add(14, "Medium", "Quietest block", "noise, width", "For positive width print the earliest zero-based starting index of a full block with the lowest sum. Print minus one if none fits.", "Remember both the best sum and where it started. Replace a winner only on a strictly lower sum to preserve ties.", "best = -1\nfor i in range(len(noise)-width+1):\n    score = sum(noise[i:i+width])\n    if best == -1 or score < lowest:\n        lowest = score\n        best = i\nreturn best",
        n=>{const a=[n,...seq(n).map(Math.abs)],k=1+n%4,b=a.slice(0,Math.max(0,a.length-k+1)).map((_,i)=>a.slice(i,i+k).reduce((x,y)=>x+y));return [[a,k],b.indexOf(Math.min(...b))]});
    // Day 30
    add(14, "Hard", "Broadcast radius", "links, start, hops", "Each directed link is a pair of names. Print sorted distinct names reachable from start in at most hops links, including start.", "Keep one frontier per distance. Follow edges out of the current layer only and remember visited names to handle cycles.", "seen = {start}\nfront = [start]\nfor step in range(hops):\n    front = [b for a,b in links if a in front and b not in seen]\n    for name in front:\n        seen.add(name)\nreturn sorted(seen)",
        n=>{const a=word(n),k=n%5;return [[[[a,'b'],['b','c'],['c',a],['d',a]],a,k],[a,...['b','c'].slice(0,k)].sort()]});
    // Day 31
    add(8, "Easy", "Sibling thumbnail", "filename", "For a POSIX file path with an extension print the sibling path formed by replacing only the final extension with .thumb.png.", "PurePosixPath.with_suffix changes the final extension. A dot in a folder or earlier in a filename stays intact.", "from pathlib import PurePosixPath\nreturn str(PurePosixPath(filename).with_suffix('.thumb.png'))",
        n=>{const a=(n%3?'v.2/':'')+word(n)+(n%2?'.copy':'');return [[a+'.JPG'],a+'.thumb.png']});
    // Day 32
    add(8, "Medium", "Quoted receipt fields", "body", "Read CSV text with headers item and qty. Print item names in row order once per purchased unit, including names containing commas.", "DictReader handles a comma inside quotes. Convert the quantity text to an integer before repeating the single-item list.", "import csv, io\nitems = []\nfor row in csv.DictReader(io.StringIO(body)):\n    items += [row['item']] * int(row['qty'])\nreturn items",
        n=>{const a='tea,'+n,k=n%4;return [['item,qty\n"'+a+'",'+k+'\nrice,1'],[...Array(k).fill(a),'rice']]});
    // Day 33
    add(8, "Medium", "Nested theme preference", "body", "Decode a JSON object with an optional ui object. Print its theme string or light if the field is absent. Preserve an empty string.", "Supply an empty dictionary for a missing parent. A present empty string differs from a missing preference.", "import json\nreturn json.loads(body).get('ui', {}).get('theme', 'light')",
        n=>{const t=n%3?'dark':'',s=n%4?{ui:n%5?{theme:t}:{}}:{};return [[JSON.stringify({...s,id:n})],n%4&&n%5?t:'light']});
    // Day 34
    add(11, "Medium", "Rejected row numbers", "cells", "Print one-based row numbers of text cells that cannot be parsed by int. Continue after each failure.", "Place try inside the loop so a single bad cell never discards later errors. Signed integers and surrounding spaces are valid.", "bad = []\nfor i, cell in enumerate(cells, 1):\n    try:\n        int(cell)\n    except ValueError:\n        bad.append(i)\nreturn bad",
        n=>{const a=[String(n),' -2 ',n%2?'3.5':'0',n%3?'':' +4'];return [[a],[...(n%2?[3]:[]),...(n%3?[4]:[])]]});
    // Day 35
    add(21, "Medium", "Monday to Friday bookings", "dates", "Print supplied ISO dates falling on weekdays in their original order. Keep duplicates.", "date.weekday numbers Monday zero through Sunday six. The first five indices are weekdays.", "from datetime import date\nreturn [s for s in dates if date.fromisoformat(s).weekday() < 5]",
        n=>{const a=[0,1,2].map(i=>new Date(Date.UTC(2024,1,n+i+1)).toISOString().slice(0,10));return [[a],a.filter(x=>![0,6].includes(new Date(x).getUTCDay()))]});
    // Day 36
    add(10, "Medium", "Repeated search filters", "tags", "Print a URL query with one tag parameter per string in order. Encode spaces as plus and escape literal plus signs. Tags contain ASCII letters, digits, spaces and plus signs.", "A dictionary cannot store the same key twice. Give urlencode a list of pairs so repeated filters survive.", "from urllib.parse import urlencode\nreturn urlencode([('tag', t) for t in tags])",
        n=>{const a=n?[word(n),'C++',...Array(n%3).fill('a b')]:[];return [[a],a.map(s=>'tag='+s.replaceAll('+','%2B').replaceAll(' ','+')).join('&')]});
    // Day 37
    add(10, "Medium", "Stop at empty page", "pages", "A service ends its results at the first empty page. Print the total records before that marker, ignoring stale pages after it.", "A short page can still contain data. Test for no records before adding the current page length.", "count = 0\nfor page in pages:\n    if not page:\n        break\n    count += len(page)\nreturn count",
        n=>{const a=seq(n);return [[[[n],a,[],[99]]],1+a.length]});
    // Day 38
    add(6, "Medium", "Reset a counter", "events", "A counter starts at zero. Each integer adds to it. The string reset sets it to zero. Print its value after every event.", "Use an instance attribute for the current value. Reset changes the state without erasing earlier snapshots in the report.", "class Counter:\n    def __init__(self):\n        self.value = 0\n    def apply(self, event):\n        if event == 'reset':\n            self.value = 0\n        else:\n            self.value += event\n        return self.value\ncounter = Counter()\nreturn [counter.apply(e) for e in events]",
        n=>{const a=[n,2,'reset',-n,...(n%2?['reset']:[])];return [[a],[n,n+2,0,-n,...(n%2?[0]:[])]]});
    // Day 39
    add(9, "Medium", "Distinct sale prices", "prices, floor", "Print up to three lowest distinct prices at or above floor in increasing order. Practice with an in-memory SQLite table.", "SELECT DISTINCT removes duplicate prices before LIMIT applies. ORDER BY determines which three survive. Bind the floor as a parameter.", "import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE sale (p INTEGER)')\ndb.executemany('INSERT INTO sale VALUES (?)', [(p,) for p in prices])\nrows = db.execute('SELECT DISTINCT p FROM sale WHERE p >= ? ORDER BY p LIMIT 3', (floor,))\nresult = [r[0] for r in rows]\ndb.close()\nreturn result",
        n=>{const a=[n,n,...seq(n).map(Math.abs)],k=n%10;return [[a,k],[...new Set(a)].filter(x=>x>=k).sort((x,y)=>x-y).slice(0,3)]});
    // Day 40
    add(8, "Medium", "Error payload archive", "lines", "Print trimmed messages from lines whose first colon follows a trimmed case-insensitive ERROR label. Skip blank messages. Preserve later colons.", "Partition once. Validate the label and the remaining text separately so a message can contain its own fields.", "out = []\nfor line in lines:\n    name, sep, msg = line.partition(':')\n    if name.strip().upper() == 'ERROR' and msg.strip():\n        out.append(msg.strip())\nreturn out",
        n=>{const a='code:'+n;return [[[' error : '+a,'error: ','warn:x',n%2?'ERROR:retry':'ERROR']],[a,...(n%2?['retry']:[])]]});
    // Day 41
    add(15, "Medium", "Trace the source reading", "cells", "For every position print the zero-based index of the most recent nonempty cell up to that point. Use minus one before any reading. Text zero is valid.", "Keep the source index as evidence. Two consecutive equal readings still come from different cells. Only an empty string carries the previous source forward.", "last = -1\nout = []\nfor i,v in enumerate(cells):\n    if v != '':\n        last = i\n    out.append(last)\nreturn out",
        n=>{const a=[...Array(n%4).fill(''),word(n),'',n%2?'0':'',''];return [[a],a.map((_,i)=>a.slice(0,i+1).findLastIndex(x=>x!==''))]});
    // Day 42
    add(15, "Medium", "Recover the missing class mean", "known, count, overall", "The known scores and the scores of count additional students together have mean overall. Print the mean of the additional scores. The number of additional students is positive.", "Reconstruct the grand total from the full class size. Subtract known points before dividing by the number of unseen students.", "return (overall*(len(known)+count)-sum(known))/count",
        n=>{const a=seq(n),k=n+1;return [[a,k,5],5+a.reduce((s,x)=>s+5-x,0)/k]});
    // Day 43
    add(15, "Medium", "Typical absolute distance", "values", "Print the median absolute deviation of a nonempty list. This is the median distance from the median.", "Find the middle once. Compute nonnegative distances to that fixed center and find their middle again. An isolated outlier has little effect.", "from statistics import median\ncenter = median(values)\nreturn median([abs(x-center) for x in values])",
        n=>{const k=n%8;return [[[n-k,n,n+k,n+99,n-99]],k]});
    // Day 44
    add(22, "Medium", "Dense histogram", "values, width", "For nonnegative integers print counts of bins starting at zero through the bin containing the maximum. Keep empty bins. Width is positive. Print an empty list for no values.", "Use integer division to turn a coordinate into a bin index. Allocate through the highest index inclusive to show gaps on the chart.", "bins = []\nif values:\n    bins = [0] * (max(values)//width + 1)\n    for x in values:\n        bins[x//width] += 1\nreturn bins",
        n=>{const a=n?[n,n,0,n%9]:[],w=1+n%5;return [[a,w],Array.from({length:n?1+Math.floor(n/w):0},(_,i)=>a.filter(x=>x>=i*w&&x<(i+1)*w).length)]});
    // Day 45
    add(15, "Medium", "Largest bill per table", "rows", "Each pair holds a table name and a signed amount. Print a dictionary of maximum amounts by table, including tables with only refunds.", "Initialize from a real observation for each table. Starting at zero invents a maximum when all entries are negative.", "best = {}\nfor table, amount in rows:\n    best[table] = max(best.get(table, amount), amount)\nreturn best",
        n=>[[[['A',-n-1],['B',n],['A',-3]]],{A:n<2?-n-1:-3,B:n}]);
    // Day 46
    add(15, "Medium", "Root mean square", "signal", "Print the square root of the mean squared amplitude of a nonempty signal. Use raw values without subtracting a mean.", "Squaring keeps positive and negative pulses from cancelling. Take the square root after averaging to restore the original units.", "from math import sqrt\nreturn sqrt(sum(x*x for x in signal) / len(signal))",
        n=>{const a=[n,-n,n%4];return [[a],Math.hypot(...a)/Math.sqrt(3)]});
    // Day 47
    add(16, "Medium", "Clip scaled observations", "values, low, high", "Print scaled readings for a fixed training range with low below high. Clamp results below zero to zero and above one to one.", "Never refit bounds on test data. Translate by low, divide by the known range and then enforce the two limits.", "return [max(0,min(1,(x-low)/(high-low))) for x in values]",
        n=>{const l=n%6,a=[n,-1,l,l+5,l+20];return [[a,l,l+10],[n>=l+10?1:(n-l)/10,0,0,0.5,1]]});
    // Day 48
    add(15, "Medium", "Trailing change", "values, lag", "For positive lag print each reading minus the one lag positions earlier. Skip readings without that history.", "Align the current series with a delayed copy. Start at lag so negative indices cannot pull values from the end.", "return [values[i]-values[i-lag] for i in range(lag,len(values))]",
        n=>{const a=[n,...seq(n)],k=1+n%4;return [[a,k],a.slice(k).map((x,i)=>x-a[i])]});
    // Day 49
    add(15, "Medium", "Unmatched invoice IDs", "invoices, paid", "Print invoice IDs with no match in paid. Preserve the original invoice order and all unpaid repeats.", "Build a membership lookup on the payment side. Scan invoices on the left so their multiplicity is preserved.", "lookup = set(paid)\nreturn [x for x in invoices if x not in lookup]",
        n=>{const a=[n,3,n,4],p=n%2?[n]:[3];return [[a,p],a.filter(x=>!p.includes(x))]});
    // Day 50
    add(15, "Hard", "Longest sensor outage", "readings", "Print the maximum consecutive count of empty strings. Text zero is a real reading. Print zero if no outage occurs.", "Track the current streak separately from the record. Update the record inside the loop to include an outage that never ends.", "longest = run = 0\nfor r in readings:\n    if r == '':\n        run += 1\n        longest = max(longest,run)\n    else:\n        run = 0\nreturn longest",
        n=>{const a=n%5,b=n%7;return [[[word(n),...Array(a).fill(''),'0',...Array(b).fill('')]],Math.max(a,b)]});
    // Day 51
    add(16, "Medium", "Find holdout leaks", "train, test", "Print sorted distinct IDs present in both training and test data. Multiple records for one person count once.", "A split by row can still expose the same person twice. Compare entity sets to detect that overlap.", "return sorted(set(train) & set(test))",
        n=>{const a=[n,1,n],b=n%2?[n,n]:[1,4];return [[a,b],[...new Set(b.filter(x=>a.includes(x)))].sort((x,y)=>x-y)]});
    // Day 52
    add(16, "Medium", "Median baseline loss", "train, test", "Use the median of nonempty train as a constant forecast. Print total absolute error on test.", "Choose the center using training values only. A median resists a large isolated value. Sum each test miss without refitting.", "from statistics import median\ncenter = median(train)\nreturn sum(abs(x-center) for x in test)",
        n=>[[[n,n+1,n+99],[0,n+2]],n+2]);
    // Day 53
    add(16, "Medium", "Break-even feature", "weight, bias, target", "Print the smallest nonnegative integer x for which weight times x plus bias reaches target. Weight is a positive integer.", "Subtract the intercept first. math.ceil rounds a fractional step up. Check whether zero already meets the target.", "from math import ceil\nreturn max(0,ceil((target-bias)/weight))",
        n=>{const w=n%7+1,b=n%9,t=n;let i=0;while(w*i+b<t)i++;return [[w,b,t],i]});
    // Day 54
    add(16, "Medium", "Worst prediction row", "actual, predicted", "For equal-length nonempty series print the first zero-based index with greatest absolute error.", "Absolute error measures distance regardless of direction. Use a strict comparison to keep the earliest tied index.", "errors = [abs(a-b) for a,b in zip(actual,predicted)]\nreturn errors.index(max(errors))",
        n=>{const a=[n,10,5],b=[n%6,n,0],d=a.map((x,i)=>Math.abs(x-b[i]));return [[a,b],d.indexOf(Math.max(...d))]});
    // Day 55
    add(16, "Hard", "Fit through the origin", "x, y", "Fit y approximately equal to w times x with zero intercept. Print the sum of paired products divided by the sum of squared inputs. Use zero if all inputs vanish. Lists have equal length.", "Forcing the intercept to zero removes centering. Squared inputs measure how much information the data provide about the slope.", "den = sum(v*v for v in x)\nreturn sum(a*b for a,b in zip(x,y))/den if den else 0",
        n=>{const a=n%4,b=n%3;return [[[a,b],[n,n+1]],a||b?(a*n+b*(n+1))/(a*a+b*b):0]});
    // Day 56
    add(16, "Medium", "Review band", "scores, low, high", "Print one label per score. Use reject below low, accept at or above high and review otherwise. Low is smaller than high.", "Compare the two endpoints separately. The low endpoint belongs to review while high already qualifies for acceptance.", "out = []\nfor s in scores:\n    if s < low:\n        out.append('reject')\n    elif s >= high:\n        out.append('accept')\n    else:\n        out.append('review')\nreturn out",
        n=>[[[n,10,20],10,20],[n<10?'reject':n<20?'review':'accept','review','accept']]);
    // Day 57
    add(16, "Medium", "Cost of screening mistakes", "pairs, miss, alarm", "For binary pairs of actual and predicted labels print total penalty. Charge miss for an undetected positive and alarm for a false positive. Correct decisions cost zero.", "Draw the two off-diagonal cells of the confusion matrix. Assign each cost according to the actual class before adding.", "total = 0\nfor a,p in pairs:\n    if a != p:\n        total += miss if a == 1 else alarm\nreturn total",
        n=>{const k=n%4;return [[[[0,0],[1,1],[0,1],...Array(k).fill([1,0])],n,3],3+n*k]});
    // Day 58
    add(16, "Medium", "Minimum hits for target recall", "hits, misses, percent", "Print how many existing misses must become hits to achieve at least percent recall. Percent is a whole number from zero to 100. Print zero if there are no actual positives.", "Converting a miss preserves the number of real positives. Multiply the target by that fixed population and round the required hits up to a whole number.", "from math import ceil\nreturn max(0,ceil((hits+misses)*percent/100)-hits)",
        n=>{let a=n%9,b=n,p=n%6*20,i=0;while((a+i)*100<(a+b)*p)i++;return [[a,b,p],i]});
    // Day 59
    add(16, "Hard", "Nearest label disagreement", "points, query", "Each point holds a coordinate and a label. Print the smallest distance from query at which a label different from the nearest label appears. Break nearest ties by input order. Print minus one if all labels match. At least one point exists.", "Sort on distance alone. Stable sorting keeps the first tied label. A second label at the same distance signals ambiguity even when both distances are zero.", "near = sorted(points,key=lambda p:abs(p[0]-query))\nreturn min((abs(x-query) for x,label in near if label != near[0][1]),default=-1)",
        n=>{const a=!!(n%4);return [[[[0,'a'],[10,a?'b':'a'],[20,'a']],n],a?(n>5&&n<=15?Math.min(n,20-n):Math.abs(n-10)):-1]});
    // Day 60
    add(16, "Hard", "Rolling last-value forecast", "history, test", "Given nonempty history predict each test value using the last observed value. After scoring, reveal the truth for the next step. Print the absolute errors in order.", "Update the state after scoring. Updating it earlier lets the forecast see the very answer it should predict.", "last = history[-1]\nerrors = []\nfor x in test:\n    errors.append(abs(x-last))\n    last = x\nreturn errors",
        n=>{const a=seq(n);return [[[0,n],a],a.map((x,i)=>Math.abs(x-(i?a[i-1]:n)))]});
    // Day 61
    add(17, "Medium", "Largest score contribution", "a, b", "For equal nonempty vectors print the earliest zero-based index with largest absolute coordinate product.", "A large negative contribution matters as much as a positive one. Multiply matching coordinates before measuring magnitude.", "parts = [abs(x*y) for x,y in zip(a,b)]\nreturn parts.index(max(parts))",
        n=>{const k=n%5;return [[[n,-3,2],[-1,k,4]],n>=Math.max(3*k,8)?0:3*k>=8?1:2]});
    // Day 62
    add(17, "Medium", "Unit direction", "vector", "Print the vector divided by its Euclidean length. Leave a zero vector unchanged.", "A direction should have length one even if the original arrow is longer. Handle a zero length before dividing.", "from math import sqrt\nlength = sqrt(sum(x*x for x in vector))\nreturn [x/length for x in vector] if length else vector",
        n=>{const a=n%3?n:0,b=n%5?3:-n;return [[[a,b,n]], [a,b,n].map(x=>x/(Math.hypot(a,b,n)||1))]});
    // Day 63
    add(17, "Medium", "Inactive neurons", "batch", "Each row contains pre-activation scores for one example. Print the zero-based column indices whose rectified outputs are zero across every example. The matrix is nonempty and rectangular.", "A rectified unit is silent for zero or negative scores. One positive example proves a column is active. Inspect columns across all rows before deciding.", "inactive = []\nfor i in range(len(batch[0])):\n    if max(row[i] for row in batch) <= 0:\n        inactive.append(i)\nreturn inactive",
        n=>{const a=[[n-20,-n,0],[0,-2,n%3]];return [[a],[...(n<=20?[0]:[]),1,...(n%3?[]:[2])]]});
    // Day 64
    add(17, "Hard", "Temperature odds", "logits, temperature", "For two logits and positive temperature print the probability of the first choice after dividing each logit by temperature and applying softmax.", "Subtract the larger scaled score before exponentiation. Changing a common offset must never change the probability. Large offsets can overflow a naive calculation.", "from math import exp\na,b = [x/temperature for x in logits]\nm = max(a,b)\nreturn exp(a-m)/(exp(a-m)+exp(b-m))",
        n=>{const a=1000+n,b=1025,t=n%4+1;return [[[a,b],t],1/(1+Math.exp((b-a)/t))]});
    // Day 65
    add(17, "Hard", "Clip a gradient step", "w, gradient, limit, rate", "Restrict the gradient to the interval from negative limit to positive limit. Print the weight after subtracting rate times that clipped gradient. Limit and rate are positive.", "Clip before multiplying by the learning rate. Negative gradients should still increase the weight even when their size is capped.", "g = max(-limit,min(limit,gradient))\nreturn w-rate*g",
        n=>{let g=n-25,k=n%7+1;return [[10,g,k,0.5],10-Math.sign(g)*Math.min(k,Math.abs(g))/2]});
    // Day 66
    add(17, "Hard", "Perceptron bias pass", "scores, labels", "Start bias at zero. For each score and matching label of minus one or one, add the label to bias if label times the sum of score and current bias is nonpositive. Print final bias.", "The current bias affects the next decision. Trace the zero margin carefully because ties trigger updates.", "bias = 0\nfor score,label in zip(scores,labels):\n    if label*(score+bias) <= 0:\n        bias += label\nreturn bias",
        n=>{const x=n-25;return [[[x,0,0],[1,-1,1]],x<=0?1:0]});
    // Day 67
    add(17, "Medium", "Cluster separation", "point, centers", "Print the gap between the two smallest absolute distances from point to at least two one-dimensional centers. Keep ties.", "The nearest center alone hides uncertainty. Two equal distances give a zero gap even if the centers are far apart.", "distances = sorted(abs(point-c) for c in centers)\nreturn distances[1]-distances[0]",
        n=>{const a=Math.abs(n-10),b=Math.abs(n-30);return [[n,[10,30]],Math.abs(a-b)]});
    // Day 68
    add(17, "Hard", "Retain empty clusters", "old, groups", "Each old center has a corresponding list of assigned scalar values. Print the new means, retaining old centers for empty groups.", "Never invent a zero observation. An empty group gives no evidence for moving its center, so preserve that coordinate.", "return [sum(g)/len(g) if g else c for c,g in zip(old,groups)]",
        n=>{const a=n%2?[n,n+2]:[];return [[[n,-1,7],[[],a,[0]]],[n,n%2?n+1:-1,0]]});
    // Day 69
    add(17, "Medium", "Mask unavailable actions", "scores, blocked", "Print the highest scoring unblocked action name, breaking ties alphabetically. Print wait if nothing remains.", "Remove forbidden actions before ranking. A score of zero for a blocked action can still beat valid negative scores.", "valid = [k for k in scores if k not in blocked]\nreturn min(valid,key=lambda k:(-scores[k],k)) if valid else 'wait'",
        n=>{const a=n%3?['x']:['x','y'];return [[{x:n,y:-1},a],n%3?'y':'wait']});
    // Day 70
    add(17, "Hard", "Credit across episode boundaries", "steps, discount", "Each pair gives a reward and an end flag of zero or one. Print discounted returns at every position. At an end flag of one include only the current reward. Assume no rewards beyond the list.", "Scan backward with a running value. Reset before adding a terminal reward to prevent the next episode from leaking into this one.", "value = 0\nout = []\nfor reward,end in steps[::-1]:\n    if end:\n        value = 0\n    value = reward + discount*value\n    out.append(value)\nreturn out[::-1]",
        n=>{const a=seq(n).concat(n).map((v,i)=>[v,Number((i+n)%3===0)]);return [[a,0.5],a.map((_,i)=>{let sum=0;for(let j=i;j<a.length;j++){sum+=a[j][0]*0.5**(j-i);if(a[j][1])break}return sum})]});
    // Day 71
    add(18, "Medium", "Hashtag stream", "text", "Print lowercase tags without the hash sign in appearance order. A tag is any hash followed by one or more ASCII letters, digits or underscores. Keep repeats.", "A parenthesized group in a regular expression makes findall collect just that part. Put the hash outside the group.", "import re\nreturn [s.lower() for s in re.findall(r'#([a-zA-Z0-9_]+)',text)]",
        n=>{const s=word(n);return [['#'+s+' # #Hi-There '+(n%2?'#Hi':'')],[s,'hi',...(n%2?['hi']:[])]]});
    // Day 72
    add(18, "Medium", "Extend a vocabulary", "vocab, tokens", "Print a dictionary extending existing positive token IDs. Assign new words consecutive IDs after the highest existing ID in order of appearance. Start at one for an empty vocabulary.", "An ID space can have gaps. Its size alone may point to an existing ID. Ignore every word already assigned.", "next_id = max(vocab.values(), default=0)+1\nfor token in tokens:\n    if token not in vocab:\n        vocab[token] = next_id\n        next_id += 1\nreturn vocab",
        n=>{const a=n?{a:n}:{};return [[a,['b','a','b','c']],{a:n||2,b:n+1,c:n?n+2:3}]});
    // Day 73
    add(18, "Medium", "Locate unknown tokens", "tokens, vocab", "Print zero-based positions of words absent from the vocabulary. A known word can have ID zero.", "Membership checks the keys directly. Looking at the truth value of a numeric ID can misclassify a known word.", "return [i for i,t in enumerate(tokens) if t not in vocab]",
        n=>{const a=word(n);return [[[a,'a','x',a],n%2?{a:0,[a]:1}:{a:0}],n%2?[2]:[0,2,3]]});
    // Day 74
    add(18, "Medium", "Sentence-safe bigrams", "sentences", "Each sentence is a token list. Print all adjacent token pairs as two-element lists in order without crossing sentence boundaries.", "Build pairs inside each sentence. A single token yields no pairs. Joining sentences first invents transitions between unrelated words.", "out = []\nfor sentence in sentences:\n    for i in range(1,len(sentence)):\n        out.append([sentence[i-1],sentence[i]])\nreturn out",
        n=>{const a=word(n);return [[[[a,'a','b'],[],['x'],[a,'c']]],[[a,'a'],['a','b'],[a,'c']]]});
    // Day 75
    add(18, "Medium", "Back off a prediction", "context, global_counts", "Use positive context counts if present, otherwise use nonempty global counts. Print the most frequent word and break ties alphabetically.", "Backoff changes which distribution is used. Never add global votes to a context that already has evidence.", "counts = context if context else global_counts\nreturn min(counts,key=lambda t:(-counts[t],t))",
        n=>{const a=n%3?{a:2,b:3}:{},b={g:n+1,h:10};return [[a,b],n%3?'b':n>=9?'g':'h']});
    // Day 76
    add(18, "Medium", "Keep whole turns", "lengths, budget", "Print how many complete most recent turns fit a nonnegative token budget. Lengths are positive and oldest first. Stop at the first turn that cannot fit.", "Walk backward. A smaller earlier turn cannot replace an expensive recent turn because the retained window must be contiguous.", "count = 0\nfor cost in lengths[::-1]:\n    if cost > budget:\n        break\n    budget -= cost\n    count += 1\nreturn count",
        n=>{const a=[1,21,5,2];return [[a,n],[2,7,28,29].filter(x=>x<=n).length]});
    // Day 77
    add(18, "Hard", "Recover chunk positions", "text, size, overlap, pos", "Print zero-based full-window indices that contain position pos. Windows start at zero and advance by size minus overlap. Omit short tails. Size is positive and overlap is nonnegative and smaller than size.", "A character can belong to several windows. Compare its position with the inclusive start and exclusive end of each complete window.", "out = []\nfor i,start in enumerate(range(0,len(text)-size+1,size-overlap)):\n    if start <= pos < start+size:\n        out.append(i)\nreturn out",
        n=>{const a=word(n)+'abcdef',k=n%5+2,r=n%k,p=n%a.length;let b=[];for(let i=0;i+k<=a.length;i+=k-r)if(Array.from({length:k},(_,j)=>i+j).includes(p))b.push(i/(k-r));return [[a,k,r,p],b]});
    // Day 78
    add(18, "Hard", "Which token supplied the maximum", "vectors", "Each row is a token embedding. For every column print the earliest zero-based row index supplying the largest value. The matrix is nonempty and rectangular.", "Keep the origin of the feature instead of only its magnitude. A strict comparison preserves the earliest token in a tie.", "out = []\nfor i in range(len(vectors[0])):\n    column = [row[i] for row in vectors]\n    out.append(column.index(max(column)))\nreturn out",
        n=>{const a=[[n,-n],[5,-2],[0,-7]];return [[a],[n>=5?0:1,n<=2?0:1]]});
    // Day 79
    add(18, "Hard", "Causal attention average", "values, weights, position", "For scalar values and matching positive weights print the weighted mean up to and including the supplied valid index. Later tokens cannot contribute.", "Mask later positions in both sums. Keeping future weights in the denominator would shrink the result even if their values were omitted.", "end = position+1\nreturn sum(x*w for x,w in zip(values[:end],weights[:end]))/sum(weights[:end])",
        n=>{const k=n%3;return [[[n,2,100],[1,2,1],k],[n,(n+4)/3,(n+104)/4][k]]});
    // Day 80
    add(18, "Hard", "Stop a looping generator", "links, seed, limit", "Each token has at most one successor in links. Starting with seed print up to limit tokens. Stop before repeating a token or after emitting a token with no successor. Limit is nonnegative.", "Check for a cycle before emitting. A missing link ends generation after the current word. The limit counts the seed too.", "result = []\ntoken = seed\nfor i in range(limit):\n    if token in result:\n        break\n    result.append(token)\n    if token not in links:\n        break\n    token = links[token]\nreturn result",
        n=>{const a=word(n);return [[{[a]:'x',x:n%2?a:'z'},a,n%6],[a,'x',...(n%2?[]:['z'])].slice(0,n%6)]});
    // Day 81
    add(19, "Medium", "Terms exclusive to one document", "docs", "Print sorted terms found in exactly one document, regardless of repeats inside that document. Each document is a list of words.", "Count a term at most once per document. A frequency of one then means that the term identifies a single source.", "from collections import Counter\ncounts = Counter(t for doc in docs for t in set(doc))\nreturn sorted(t for t in counts if counts[t] == 1)",
        n=>{const a=word(n);return [[[[a,a,'x'],['x','b'],n%2?[a]:[]]],n%2?['b']:['b',a]]});
    // Day 82
    add(19, "Medium", "Conjunctive postings", "index, terms", "Print sorted document IDs present in every requested posting list. An absent term or an empty query gives an empty result.", "Start with the first posting list and narrow it by intersection. A missing term has no postings so nothing can survive.", "common = set(index.get(terms[0],[])) if terms else set()\nfor t in terms[1:]:\n    common = common & set(index.get(t,[]))\nreturn sorted(common)",
        n=>{const t=n%3?['a',n%2?'b':'c']:[];return [[{a:[n,99],b:[n]},t],n%3&&n%2?[n]:[]]});
    // Day 83
    add(19, "Hard", "Rank by Jaccard overlap", "query, docs", "Print zero-based document indices ordered by decreasing size of intersection divided by size of union with the query. Treat an empty union as zero. Break ties by smaller index. Inputs are token lists.", "A long document can contain a matching word by chance. Divide the shared count by all distinct terms seen on either side. A stable sort keeps tied indices in order.", "q = set(query)\ndef score(i):\n    d = set(docs[i])\n    union = q.union(d)\n    return len(q & d)/len(union) if union else 0\nreturn sorted(range(len(docs)),key=score,reverse=True)",
        n=>{const a=word(n);return [[[a],[[a,'x'],n%2?[a]:[],[a,'x','z']]],n%2?[1,0,2]:[0,2,1]]});
    // Day 84
    add(19, "Medium", "Precision at a cutoff", "ranked, relevant, k", "Print the fraction of returned items in the first k positions that are relevant. Ranked IDs are unique. Use zero when nothing was returned. k is nonnegative.", "Use the number actually shown as the denominator. A short result list can have perfect precision even if fewer than k items exist.", "shown = ranked[:k]\nreturn sum(i in relevant for i in shown)/len(shown) if shown else 0",
        n=>{const k=n%6;return [[[n,55,77],[n,77],k],[0,1,0.5,2/3,2/3,2/3][k]]});
    // Day 85
    add(19, "Hard", "One excerpt per source", "rows, budget", "Each pair contains a source and positive word cost. Print source names in order of selection. Skip oversized excerpts and already selected sources. An oversized excerpt leaves its source eligible for a smaller one.", "Reserve the source only after the cost fits. Skipping a large item should preserve both the available budget and later options.", "chosen = []\nfor name,cost in rows:\n    if cost <= budget and name not in chosen:\n        chosen.append(name)\n        budget -= cost\nreturn chosen",
        n=>[[[['a',20],['b',3],['a',1],['b',1]],n],n>=21?['a','b']:n>=20?['a']:n>=4?['b','a']:n===3?['b']:n?['a',...(n===2?['b']:[])]:[]]);
    // Day 86
    add(19, "Medium", "Number the evidence", "notes", "Print nonblank notes trimmed and prefixed with consecutive numbers in square brackets followed by one space. Join lines with a newline and omit the trailing newline.", "Drop blank notes before numbering to avoid gaps. Join adds separators only between completed lines.", "clean = [s.strip() for s in notes if s.strip()]\nreturn '\\n'.join('['+str(i)+'] '+s for i,s in enumerate(clean,1))",
        n=>{const a=word(n);return [[[' ',a,'',n%2?' b ':'']],'[1] '+a+(n%2?'\n[2] b':'')]});
    // Day 87
    add(19, "Medium", "Validate confidence", "body", "Parse a JSON string. Print valid only for an object with a numeric confidence between zero and one inclusive. Reject booleans. Print invalid for all other cases including malformed text.", "Use exact types because Python booleans count as integers in arithmetic. Check the outer object before reading its field.", "import json\ntry:\n    data = json.loads(body)\nexcept ValueError:\n    data = {}\nv = data.get('confidence') if isinstance(data,dict) else None\nreturn 'valid' if type(v) in (float,int) and 0 <= v <= 1 else 'invalid'",
        n=>{const v=n%5===0?true:(n-1)/30;return [[n%7?JSON.stringify({id:n,confidence:v}):'bad'+n],n%7&&n%5&&n<=31?'valid':'invalid']});
    // Day 88
    add(19, "Medium", "Report dangling citations", "cited, known", "Print unknown citation IDs once each in order of first appearance.", "Filter by membership before using dictionary key order to remove repeated warnings. A sorted set would erase the order of discovery.", "return list(dict.fromkeys(i for i in cited if i not in known))",
        n=>[[[n,77,n,66],[77]], [n,66]]);
    // Day 89
    add(19, "Hard", "Count cache misses after edits", "events", "Each event is a pair containing read or edit and a key. A read of an uncached key costs one and caches it. An edit removes that key if present. Print total cost starting empty.", "A set represents warm entries. The discard method tolerates an absent entry. Edits affect only the edited key.", "warm = set()\ncost = 0\nfor op,key in events:\n    if op == 'edit':\n        warm.discard(key)\n    elif key not in warm:\n        cost += 1\n        warm.add(key)\nreturn cost",
        n=>{const a=word(n);return [[[['read',a],['read','x'],['edit',n%2?a:'z'],['read',a],['read','x']]],2+n%2]});
    // Day 90
    add(19, "Hard", "Greedy evidence coverage", "terms, docs", "Scan token lists in order. Print zero-based indices of documents that contribute at least one previously uncovered query term. Ignore repeats and unrelated terms.", "Track the remaining query as a set. Only a nonempty intersection earns a place. Remove all terms just covered before considering another source.", "missing = set(terms)\nchosen = []\nfor i,d in enumerate(docs):\n    if missing & set(d):\n        chosen.append(i)\n        missing = missing - set(d)\nreturn chosen",
        n=>{const a=word(n);return [[[a,'x'],[[a],[a],n%2?['x']:[],['x']]],[0,n%2?2:3]]});
    // Day 91
    add(20, "Medium", "Route exact commands", "messages, commands", "Print the first word lowercased for each message if it matches a listed lowercase command. Otherwise print unknown for that message. Ignore leading whitespace.", "Splitting before matching prevents a prefix such as listing from triggering list. Guard the first lookup for empty messages.", "out = []\nfor msg in messages:\n    parts = msg.lower().split()\n    out.append(parts[0] if parts and parts[0] in commands else 'unknown')\nreturn out",
        n=>{const a=word(n);return [[[' LIST '+a,'listing','',a],n%2?['list',a]:['list']],['list','unknown','unknown',n%2?a:'unknown']]});
    // Day 92
    add(20, "Medium", "Reject extra arguments", "requests", "Each request is a dictionary. Print zero-based indices of requests containing exactly the key name with a nonblank string value. Reject all extra fields.", "Compare the full key set first. A valid name does not excuse unexpected fields. Strip only after checking the value type.", "valid = []\nfor i,r in enumerate(requests):\n    if set(r) == {'name'} and isinstance(r['name'],str) and r['name'].strip():\n        valid.append(i)\nreturn valid",
        n=>{const a=word(n);return [[[{name:a},{name:a,x:1},{name:n},{name:n%2?' ':'x'}]],n%2?[0]:[0,3]]});
    // Day 93
    add(20, "Medium", "Dispatch text operations", "text, actions", "Apply actions from left to right to text. Support upper, trim and reverse. Stop before the first unknown action and print the current text.", "Explicit branches keep the operation set small. Each step consumes the previous result. Unknown names end the chain immediately.", "for op in actions:\n    if op == 'upper':\n        text = text.upper()\n    elif op == 'trim':\n        text = text.strip()\n    elif op == 'reverse':\n        text = text[::-1]\n    else:\n        break\nreturn text",
        n=>{const a=word(n);return [[' '+a+' ',['trim',n%2?'stop':'upper','reverse']],n%2?a:[...a.toUpperCase()].reverse().join('')]});
    // Day 94
    add(20, "Medium", "Forget earlier turns", "messages", "Each pair contains role and text. Print user texts after the last reset role. If no reset exists use the whole history. Ignore all other roles.", "A reset discards the entire accumulated list. A turn after it can start a fresh memory even if the earlier conversation was long.", "memory = []\nfor role,text in messages:\n    if role == 'reset':\n        memory = []\n    elif role == 'user':\n        memory.append(text)\nreturn memory",
        n=>{const a=word(n);return [[[['user',a],['tool','x'],[n%2?'reset':'assistant','ok'],['user','b']]],n%2?['b']:[a,'b']]});
    // Day 95
    add(20, "Hard", "Ready tasks in one round", "needs, done", "A dictionary maps task names to lists of prerequisites. Print sorted names of unfinished tasks whose prerequisites were all completed before this round. Do not unlock more tasks during the scan.", "Freeze the completed set. Returning a task as ready does not mean it already ran. This distinction prevents dependent actions in the same round.", "finished = set(done)\nreturn sorted(k for k,v in needs.items() if k not in finished and set(v).issubset(finished))",
        n=>{const a=word(n);return [[{[a]:[],b:[a],c:['b'],d:['d']},n%2?[a]:[]],n%2?['b']:[a]]});
    // Day 96
    add(20, "Medium", "Retry with capped delays", "statuses, cap", "Read status codes until the first code below 500. Each preceding server failure schedules a retry after one second, then two, four and so on capped at cap positive seconds. Print the list of scheduled delays.", "Limit the next delay when doubling. The first nonserver response ends the sequence even when more status codes follow.", "delay = 1\nout = []\nfor status in statuses:\n    if status < 500:\n        break\n    out.append(delay)\n    delay = min(cap,2*delay)\nreturn out",
        n=>{const a=Array(n%7).fill(503),k=n+1;return [[[...a,404,500],k],a.map((_,i)=>Math.min(k,2**i))]});
    // Day 97
    add(20, "Hard", "One-use approvals", "events", "Each pair contains grant or use and a tool name. A grant adds one credit to that tool. Each use consumes one if available. Print allow or deny for every use in order.", "A reusable set cannot express multiple credits. Keep a separate count per tool and never charge a rejected use.", "credits = {}\nout = []\nfor action,key in events:\n    if action == 'grant':\n        credits[key] = credits.get(key,0)+1\n    elif credits.get(key,0):\n        credits[key] -= 1\n        out.append('allow')\n    else:\n        out.append('deny')\nreturn out",
        n=>{const a=word(n);return [[[['grant',a],['use','z'],[n%2?'use':'grant',a],['use',a],['use',a]]],n%2?['deny','allow','deny','deny']:['deny','allow','allow']]});
    // Day 98
    add(20, "Hard", "First invalid transition", "events", "Start idle. Only start from idle to busy and finish from busy to idle are legal. Print the first illegal zero-based index or minus one when every transition is legal. A busy ending is allowed.", "Inspect the state before each transition. Missing rules are errors in this workflow. Stop at the first missing rule so later events cannot hide it.", "state = 'idle'\nrules = {('idle','start'):'busy',('busy','finish'):'idle'}\nbad = -1\nfor i,event in enumerate(events):\n    if (state,event) not in rules:\n        bad = i\n        break\n    state = rules[state,event]\nreturn bad",
        n=>{const a=Array.from({length:n},(_,i)=>i%2?'finish':'start');return [[[...a,...(n%3?['bad']:[])]],n%3?n:-1]});
    // Day 99
    add(20, "Hard", "Open tool calls", "events", "Each pair is a start or end and a call ID. Starts have unique IDs. Ignore unmatched ends. Print sorted IDs still open at the end.", "Process events in chronological order. A stray end cannot cancel a later start. Set discard tolerates an already absent ID.", "active = set()\nfor event,key in events:\n    if event == 'start':\n        active.add(key)\n    else:\n        active.discard(key)\nreturn sorted(active)",
        n=>{const a=word(n);return [[[['end',a],['start',a],['start','b'],['end',n%2?'b':a]]],n%2?[a]:['b']]});
    // Day 100
    add(20, "Hard", "Research with a lookup budget", "plan, notes, budget", "Scan source IDs in order. Skip IDs already tried at no cost. Each new lookup costs one even when absent. Stop when the nonnegative budget runs out. Print found notes in lookup order.", "Keep the attempted set separate from the evidence list. Missing sources spend budget and enter the attempted set. A repeated missing source must never cost a second lookup.", "tried = set()\nfound = []\nfor key in plan:\n    if key in tried:\n        continue\n    if len(tried) >= budget:\n        break\n    tried.add(key)\n    if key in notes:\n        found.append(notes[key])\nreturn found",
        n=>{const a=word(n),k=n%5;return [[['x','x','a','a','b'],{a:a,b:'end'},k],k<2?[]:k===2?[a]:[a,'end']]});
    return tasks;
}
if(typeof module!=='undefined') module.exports=originalTasks;
else window.originalTasks=originalTasks;
