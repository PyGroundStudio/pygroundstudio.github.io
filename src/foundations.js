// Each workshop has an editable faulty program and a separate transfer task.
// Inputs are lines of text. Expected values are literal console output.
const foundations = [
{
title:"Print a two-line sign",
goal:"Make a sign for a book exchange. The first line says Books and the second says Free. You decide where each line ends.",
explain:"A program is a sequence of instructions. Start by reading one instruction from left to right. The name print tells Python what to do. The opening parenthesis starts the information you give it. Between the two quotes is a string, a piece of text. The closing parenthesis finishes the instruction. Only the characters inside the quotes appear on the sign. Python uses the quotes to find the text, then leaves them out of the output.",
trace:"Read the two lines in order. After writing Books, print moves to the next line. The second call starts there. The space before Free is part of the second string, so it moves the word one place to the right. An empty pair of quotes prints a blank line. Try inserting one between the calls and count the lines.",
mistake:"If you see SyntaxError, Python could not read the instructions. Look for a missing closing quote or parenthesis. A different problem is a program that runs but prints the wrong thing. Compare the two strings one character at a time, including capital letters and spaces.",
predict:"Which line will start with a space?",
why:"The second line starts with a space because the space comes after the opening quote.",
repair:"Remove the leading space. Keep two separate lines.",
bug:'print("Books")\nprint(" Free")', fix:'print("Books")\nprint("Free")',
checks:[["","Books\nFree"]],
build:"Write a museum label. Print Moon on the first line, a blank second line and Earth on the third. Use three calls to print.",
start:'# Print the three lines below',answer:'print("Moon")\nprint("")\nprint("Earth")',cases:[["","Moon\n\nEarth"]],
reflect:"Could you explain why two programs that look almost identical produce different signs? Now make a label for a different exhibit on paper."
},
{
title:"Turn a name into a ticket",
goal:"Read a visitor’s name at run time and put it on a ticket. A second visitor should get a new ticket without anyone editing the program.",
explain:"Imagine a box with a label on its lid. In Python the label is a variable name. When you write visitor = input(), Python first does the work on the right. The call to input reads one line of text. The equals sign then gives that value the name visitor. This is assignment. When you see visitor later, substitute the value you just read. Surrounding visitor with quotes changes the meaning completely. It becomes the seven letters of the label itself.",
trace:"For an input of Asha, write visitor on paper and put Asha beside it. Look at the print line. Only names outside quotes are replaced with their values. The plus operator joins two strings without inserting anything. Include a space at the end of the first string if you want the name separated from the label.",
mistake:"A NameError means Python has reached a name it does not know. Check the spelling and capitalization on both lines. If you get the same output for every name, look for quotes around a variable or a name typed directly into the program.",
predict:"Will the faulty ticket contain Asha or visitor?",
why:"It prints visitor for everyone. The second string is quoted, so Python never looks up the name.",
repair:"Use the value read from the visitor. Print Ticket followed by one space and the supplied name.",
bug:'visitor = input()\nprint("Ticket " + "visitor")',fix:'visitor = input()\nprint("Ticket " + visitor)',
checks:[["Asha","Ticket Asha"],["Jo Lee","Ticket Jo Lee"],["7","Ticket 7"]],
build:"Make a route board. Read the departure city on line one and the arrival city on line two. Put the word to between them with one space on each side.",
start:"origin = input()\n# Read the destination and print the route",answer:'origin = input()\ndestination = input()\nprint(origin + " to " + destination)',
cases:[["Delhi\nPune","Delhi to Pune"],["New York\nBoston","New York to Boston"],["A\nB","A to B"]],
reflect:"Why do the two calls read different cities? Each call consumes the next line. The main greeting challenge supplies name directly, so skip the input call there."
},
{
title:"Count seats without repeating digits",
goal:"Calculate the seating capacity of a hall from the number of rows and seats in each row. Keep track of the difference between a digit you can read and a number you can multiply.",
explain:"The characters 1 and 2 typed together arrive from input as the string '12'. They look like a number to us. Python still needs to know whether you want to do arithmetic or keep the exact spelling, as you might for a postcode. Calling int on '12' produces the whole number 12. When calls are nested, finish the inner one first. Read int(input()) as two instructions, read the line and then convert it.",
trace:"Suppose the hall has three rows. With rows as text, rows * 4 makes four copies of '3'. With rows as an integer, the same operator makes four groups of three. On paper, draw the rows and count the seats. Compare the count with both outputs. Try a value of zero too. Repeating the character zero still makes text.",
mistake:"A ValueError from int often means the text is not written as a whole number. For this activity the input is guaranteed to contain whole numbers. If you need a label, str turns a number back into text before you join it to another string.",
predict:"What will the faulty program print for three rows?",
why:"It prints 3333. Multiplication with a string repeats it. Multiplication with two numbers calculates a product.",
repair:"Each row has four seats. Convert the line to a whole number before multiplying.",
bug:"rows = input()\nprint(rows * 4)",fix:"rows = int(input())\nprint(rows * 4)",
checks:[["3","12"],["12","48"],["0","0"]],
build:"Read the number of trays and the cups per tray on separate lines. Print Cups followed by one space and the total number of cups.",
start:"trays = int(input())",answer:'trays = int(input())\ncups = int(input())\nprint("Cups " + str(trays * cups))',
cases:[["3\n6","Cups 18"],["12\n2","Cups 24"],["0\n8","Cups 0"]],
reflect:"Would you convert a registration code like 007 to an integer? It would lose the leading zeros. Choose a type according to the job."
},
{
title:"Decide whether a share can have a fraction",
goal:"Divide a length of ribbon among makers. Compare it with a box of sealed markers. You can cut ribbon into fractions, but a maker needs a whole marker.",
explain:"Use / when you want the size of an equal share. Even 8 / 4 produces 2.0, a floating point number. Use // for floor division. It rounds the quotient down to the nearest whole number. For positive counts, this tells you how many complete items each person can take. A difference in the question changes the operator even when the numbers stay the same.",
trace:"Trace 11 divided among 4 people. Two whole markers each uses eight markers. Giving everyone a third would require twelve. Floor division therefore gives two. Eleven metres of ribbon can be cut into four lengths of 2.75 metres. The two answers describe different things. Record the unit next to the number before choosing the operation.",
mistake:"Rounding a result after using // cannot bring back a discarded fraction. First divide with / and then apply round(value, 2) if the answer should be rounded to two decimal places. It returns a number. A result of 2.5 is valid even without a trailing zero. The examples assume a positive divisor because Python raises ZeroDivisionError for a zero divisor.",
predict:"Will five metres shared by two people produce 2 or 2.5 in the faulty version?",
why:"It produces 2. Floor division has already discarded the half metre.",
repair:"Read metres and people. Print the length of each ribbon rounded to two decimal places.",
bug:"metres = int(input())\npeople = int(input())\nprint(round(metres // people, 2))",fix:"metres = int(input())\npeople = int(input())\nprint(round(metres / people, 2))",
checks:[["5\n2","2.5"],["10\n3","3.33"],["8\n4","2.0"]],
build:"A carton holds six sealed bottles. Read the bottle count. Print the number of full cartons, then the bottle count divided by six rounded to two decimal places on a new line.",
start:"bottles = int(input())",answer:"bottles = int(input())\nprint(bottles // 6)\nprint(round(bottles / 6, 2))",
cases:[["8","1\n1.33"],["12","2\n2.0"],["0","0\n0.0"]],
reflect:"For a trip of 10 kilometres in 3 hours, which operator would preserve the fractional part of your average speed?"
},
{
title:"Clean a badge without changing the original",
goal:"Prepare a badge from a messy sign-up entry. Keep the original entry available so you can compare it with the cleaned text.",
explain:"A method is an operation attached to a value. Put a dot after a string or its variable name, then write the method name and parentheses. The parentheses tell Python to run it. The strip method removes whitespace from the beginning and end. The title method changes the case of words. It is a simple formatting rule. Always check with people before changing the spelling of a real name.",
trace:"Write the original as '  mIRA sen  '. The spaces are easiest to see between quotes. The result of strip is 'mIRA sen'. Calling title on that result produces 'Mira Sen'. Both operations produce new strings. The name raw continues to refer to the original until you assign something else to it. You can keep the intermediate result in a variable or call the next method immediately on the returned string.",
mistake:"Calling raw.strip() alone computes a result and discards it. Another common surprise is an extra space in the middle. Strip only changes the edges. Use the test with two internal spaces to check that your code preserves both.",
predict:"Does calling strip on its own remove the spaces from raw?",
why:"No. The cleaned result was never saved. The next line uses the original string again.",
repair:"Print the title-cased name without leading or trailing whitespace. Keep spaces between words.",
bug:"raw = input()\nraw.strip()\nprint(raw.title())",fix:"raw = input()\nclean = raw.strip()\nprint(clean.title())",
checks:[["  mIRA sen  ","Mira Sen"],["jo","Jo"],["  a  b ","A  B"]],
build:"Read a station code. Print the original between square brackets, then the trimmed uppercase version on the next line. The brackets are ordinary text.",
start:"raw = input()",answer:'raw = input()\nprint("[" + raw + "]")\nprint(raw.strip().upper())',
cases:[["  blr ","[  blr ]\nBLR"],["DeL","[DeL]\nDEL"],["a b","[a b]\nA B"]],
reflect:"Which version would you keep for a receipt, and which version would you use to compare codes? A single program can keep both."
},
{
title:"Pair socks and account for leftovers",
goal:"Choose a message based on whether socks can all be paired. A correct program must handle an empty drawer as well as a full one.",
explain:"Take seven socks and move two at a time onto the table. Three pairs fit. One sock remains. Floor division tells you the number of pairs. The percent operator gives the remainder after forming the pairs. Every whole number divided by two leaves either zero or one. That observation lets one rule cover every drawer size.",
trace:"Start with the number six. Calculate six percent two on paper, then compare the result with zero. A comparison produces True or False. With a true test Python runs the indented line under if and skips the else branch. For seven, the comparison is false and execution moves to else. After either branch Python continues with any lines aligned with if.",
mistake:"One equals sign assigns a value to a name. Two equals signs compare values. Python also uses indentation to decide which lines belong to each branch. Use four spaces after a line that opens a branch and line up else with if. If both labels appear, look for an output line that escaped its branch.",
predict:"For six socks, how many pairs are there and how many socks are left?",
why:"Three pairs leave zero loose socks. The buggy comparison asks whether the number of pairs is zero.",
repair:"Print paired if no sock is left over. Otherwise print spare. Zero socks counts as paired.",
bug:"socks = int(input())\nif socks // 2 == 0:\n    print('paired')\nelse:\n    print('spare')",
fix:"socks = int(input())\nif socks % 2 == 0:\n    print('paired')\nelse:\n    print('spare')",
checks:[["6","paired"],["7","spare"],["0","paired"],["1","spare"]],
build:"A bell rings every fifth minute after a clock starts, including minute zero. Read a minute and print ring or wait.",
start:"minute = int(input())",answer:"minute = int(input())\nif minute % 5 == 0:\n    print('ring')\nelse:\n    print('wait')",
cases:[["0","ring"],["4","wait"],["5","ring"],["12","wait"],["25","ring"]],
reflect:"What do 0, 5 and 25 have in common? Explain how the same check handles all three without listing them."
},
{
title:"Put each visitor in exactly one queue",
goal:"Turn written age bands into code. Ages below five use the family queue, ages five through eleven use junior, and everyone else uses standard.",
explain:"Draw a number line and mark five and twelve. Decide where each marked number belongs before you write the program. Less than leaves the boundary out. Less than or equal includes it. The same distinction applies to greater than. A single character can move a visitor into the wrong queue.",
trace:"Test the lowest group first. If the age is below five, you already know the queue. An elif is a second decision reached only after the first test fails. By the time Python reaches it, the age must be at least five. Checking whether it is below twelve is enough to isolate the middle band. Else catches every remaining age. For eleven the first comparison fails and the second succeeds. For twelve both comparisons fail.",
mistake:"Two independent if statements can both run. If the first one prints family and a second one checks for ages under twelve, a four-year-old might get two tickets. Connect mutually exclusive choices with elif and else. Test just below, exactly on and just above each boundary.",
predict:"Where does the faulty program send a five-year-old?",
why:"The first test includes five, so Python prints family and skips the remaining branches.",
repair:"Move five into junior while keeping twelve in standard. Read a whole number of years.",
bug:"age = int(input())\nif age <= 5:\n    print('family')\nelif age < 12:\n    print('junior')\nelse:\n    print('standard')",
fix:"age = int(input())\nif age < 5:\n    print('family')\nelif age < 12:\n    print('junior')\nelse:\n    print('standard')",
checks:[["4","family"],["5","junior"],["6","junior"],["11","junior"],["12","standard"],["13","standard"]],
build:"Read the number of seats still available. Print full for zero, nearly full for one to three and open for larger counts. Counts cannot be negative.",
start:"seats = int(input())",answer:"seats = int(input())\nif seats == 0:\n    print('full')\nelif seats <= 3:\n    print('nearly full')\nelse:\n    print('open')",
cases:[["0","full"],["1","nearly full"],["3","nearly full"],["4","open"],["9","open"]],
reflect:"Which test protects the second branch from seeing zero? Explain what would happen if you reversed the two tests."
},
{
title:"Read the next stop safely",
goal:"Find the first available destination. Decide what to show when the route contains no stops.",
explain:"A list groups values in order. Write square brackets around the values and separate neighbours with commas. Each value has a position called an index. Count the number of steps from the beginning of the list. The first item takes zero steps to reach. The second takes one. A list containing just one item has an index zero and no index one.",
trace:"Draw two boxes labelled zero and one. Put Park in the first box and Museum in the second. Reading stops[1] retrieves Museum even though a passenger reaches Park first. Now erase both boxes. The name stops can still hold an empty list, written as two brackets with nothing inside. In an if test that list acts like False. A list containing at least one item acts like True.",
mistake:"An IndexError means the requested position does not exist. Check whether a list has anything in it before requesting the first item. This check must happen before the lookup, because Python cannot undo an error by checking on the following line. A list containing the number zero still contains one item.",
predict:"What does the original route display for Park followed by Museum?",
why:"Index one selects Museum. It also fails completely when only Park is present.",
repair:"Read one destination per line. Print the first destination in the list.",
bug:"stops = [input(), input()]\nprint(stops[1])",fix:"stops = [input(), input()]\nprint(stops[0])",
checks:[["Park\nMuseum","Park"],["Home\nPier","Home"]],
build:"Read a count, either 0 or 1. Start with an empty list. Only for 1, read the next line and put that one name in a list. Use the list to print the first name or nobody.",
start:"count = int(input())\nnames = []",answer:"count = int(input())\nnames = []\nif count == 1:\n    names = [input()]\nif names:\n    print(names[0])\nelse:\n    print('nobody')",
cases:[["0","nobody"],["1\nAda","Ada"],["1\n0","0"]],
reflect:"How many input lines does each case provide? Reading a second line unconditionally would exhaust the empty queue’s input."
},
{
title:"Watch a running total change",
goal:"Build a counter that remembers earlier deposits. Learn to distinguish work that happens once from work that happens for each item.",
explain:"A for loop gives a temporary name to each value in turn. Read for amount in deposits as an instruction to visit the deposits in their original order. The indented lines form the body. Python runs the body once per value. The first line back at the left margin runs after all visits have finished.",
trace:"Use two columns on paper for amount and total. Start the total at zero above the table. For deposits of 3, 5 and 2, the new totals are 3, 8 and 10. Each row needs the previous row. The instruction total += amount takes the old total, adds the current deposit and assigns the result back to total. Writing total = amount instead would forget every previous deposit.",
mistake:"Initialization belongs before the loop. Putting it inside resets the memory on each visit. Place a print inside the loop if you need a receipt after every deposit. Move it outside to show only the final balance. With an empty list, the loop skips every indented instruction and the original balance is still available.",
predict:"For 3, 5 and 2, which deposit survives the faulty version?",
why:"Only 2 survives. The assignment inside the loop replaces the previous total with zero on every visit.",
repair:"Keep every deposit. Read three whole numbers and print their total once using a loop.",
bug:"deposits = [int(input()), int(input()), int(input())]\nfor amount in deposits:\n    total = 0\n    total += amount\nprint(total)",
fix:"deposits = [int(input()), int(input()), int(input())]\ntotal = 0\nfor amount in deposits:\n    total += amount\nprint(total)",
checks:[["3\n5\n2","10"],["0\n0\n0","0"],["1\n1\n1","3"]],
build:"Read three deliveries. Print the running stock after each delivery on its own line. Start with zero. Repeated deliveries count separately.",
start:"deliveries = [int(input()), int(input()), int(input())]",answer:"deliveries = [int(input()), int(input()), int(input())]\nstock = 0\nfor delivery in deliveries:\n    stock += delivery\n    print(stock)",
cases:[["3\n5\n2","3\n8\n10"],["2\n2\n2","2\n4\n6"],["0\n6\n0","0\n6\n6"]],
reflect:"Why can sum replace a loop that prints just the final total, while the running receipt needs more information?"
},
{
title:"Build a café checkout",
goal:"Combine addition, comparison and subtraction in a checkout. A customer who pays the exact price should see zero change. A customer with insufficient cash should see a message.",
explain:"Start by writing the input contract. In this workshop, the first two lines are item prices and the third is the payment. Use whole rupees here. The main challenge will supply a list of prices and a cash amount, so the same reasoning will work with a longer basket. Keep prices separate from payment. A payment is money received, while each price increases the amount due.",
trace:"For prices of 7 and 5, sum adds the list and produces 12. Compare cash with 12 before calculating change. With 11 the purchase cannot go ahead. With 12 the purchase succeeds and 12 minus 12 gives zero. With 20 you return 8. Write these three examples next to each other. They cover a shortage, equality and a surplus. A negative balance can describe debt, but the receipt here requires the word short.",
mistake:"Using less than or equal would reject an exact payment. Rounding each item early can also change a total. In the main challenge add the basket, round the total to two places, compare it with cash and round the change. This is an exercise in the specified rounding rule. For the workshop all amounts are integers.",
predict:"What happens when the two items cost 7 and 5 and cash is exactly 12?",
why:"The faulty condition includes equality and prints short even though the full bill is covered.",
repair:"Fix the payment boundary. Print short for insufficient cash, otherwise print the amount to give back.",
bug:"prices = [int(input()), int(input())]\ncash = int(input())\nbill = sum(prices)\nif cash <= bill:\n    print('short')\nelse:\n    print(cash - bill)",
fix:"prices = [int(input()), int(input())]\ncash = int(input())\nbill = sum(prices)\nif cash < bill:\n    print('short')\nelse:\n    print(cash - bill)",
checks:[["7\n5\n12","0"],["7\n5\n11","short"],["7\n5\n20","8"],["0\n0\n0","0"]],
build:"Make a stock desk. Read available stock and two order quantities. If both orders together exceed stock, print the number of missing items. Otherwise print ready.",
start:"stock = int(input())\norders = [int(input()), int(input())]",answer:"stock = int(input())\norders = [int(input()), int(input())]\nneeded = sum(orders)\nif needed > stock:\n    print(needed - stock)\nelse:\n    print('ready')",
cases:[["4\n3\n3","2"],["5\n2\n3","ready"],["10\n1\n2","ready"],["0\n0\n0","ready"]],
reflect:"Compare the two desks. Which value is available, which is required and what must happen when they are equal? Explain your decision before opening the café challenge."
}
];
// Each repair introduces one deliberate error into the day's worked example.
const repairs = [
    /* 11 */ [">=",">","Two sits on the boundary. Trace the list after each append. A strict comparison drops the very first qualifying score."],
    /* 12 */ [":2","2:","Draw a cut between b and c. Keep the letters before that cut by using two as the stopping position."],
    /* 13 */ ["-1","1","A positive step walks forward. With both endpoints blank a negative step starts at E and walks back through A."],
    /* 14 */ [".split()",".split(' ')","A literal separator leaves empty fields between adjacent spaces. Let Python skip runs of whitespace when counting words."],
    /* 15 */ ["'book'","'pen'","Ask for an absent book to test the fallback. Looking up pen uses its stored value and never reaches the default."],
    /* 16 */ ["counts.get(item, 0)","0","After one vote the box for a holds one. Starting over at zero for every vote erases that first result."],
    /* 17 */ ["set(","list(","The first and third visits have the same name. A set collapses equal names while still distinguishing uppercase and lowercase."],
    /* 18 */ ["reverse=True","reverse=False","Read the scoreboard from the highest value down. Change the direction while preserving both tied scores."],
    /* 19 */ ["x * 2","x + 2","Adding two happens to double the first input. Try the call with three to see where these rules diverge."],
    /* 20 */ ["x > 2","x >= 2","Each comparison adds one for true or zero for false. Only three and four exceed two."],
    /* 21 */ ["enumerate('aba')","enumerate('aba', 1)","The second letter occupies index one. Use the same numbering as square brackets so the result works for a lookup."],
    /* 22 */ ["append(total)","append(step)","A deposit of three followed by a withdrawal of one leaves two. Record the balance after each transaction."],
    /* 23 */ [".casefold()",".strip()","The first and last letters differ in case. Removing surrounding spaces cannot reconcile the pair. Normalize case before reversing."],
    /* 24 */ ["list(dict.fromkeys","sorted(dict.fromkeys","A dictionary remembers the first appearance of each key. Sorting destroys that information. The first b must stay before a."],
    /* 25 */ [" & "," | ","Draw two circles and place two in their overlap. A union takes everything in either circle. Keep only the overlap."],
    /* 26 */ ["8 - 5","8 + 5","Five needs three to make eight. Look for the amount still needed to reach the target."],
    /* 27 */ ["else -1","else 1","Opening raises the count of unfinished groups. A closing symbol consumes one. Two opens and a close leave one group unfinished."],
    /* 28 */ ["mid < 3","mid <= 3","When the midpoint is three it still qualifies. Advancing past it loses the first position that meets the threshold."],
    /* 29 */ ["range(2)","range(1)","Both zero and one are legal starts for a pair. The upper argument of range is excluded."],
    /* 30 */ ["popleft()","pop()","A entered before B. Removing from the same end where work arrives explores B first and breaks the queue order."],
    /* 31 */ [".suffix",".name","Separate folder, filename and extension. The filename still includes the stem a. Keep only the extension with its leading dot."],
    /* 32 */ ["sum(","max(","The first line names the column. The next two rows contribute four and five units. Taking the largest ignores one purchase."],
    /* 33 */ ["'size', 1","'Size', 1","The parsed key is lowercase. A capitalization error silently selects the default even though the setting exists."],
    /* 34 */ ["except ValueError","except TypeError","The parser accepts text but these characters cannot form an integer. Catch the specific failure for an invalid value."],
    /* 35 */ [" - a).days"," - a).seconds","February 2024 has a leap day. Count two midnight crossings. The seconds field excludes whole days."],
    /* 36 */ ["sorted(fields.items())","list(fields.items())","The dictionary was filled in q then id order. Order the pairs by key before encoding for reproducible queries."],
    /* 37 */ ["for v in page]","for v in page[:1]]","Each inner loop must finish its entire page. Taking only the first item loses the second record."],
    /* 38 */ ["self.on = True","on = True","Assigning a local name leaves the lamp unchanged. The caller reads the attribute on the same object after the method finishes."],
    /* 39 */ ["price >=","price >","The placeholder receives two. A strict comparison excludes the cheaper toy even though it meets the minimum."],
    /* 40 */ ["label.strip().upper()","label.upper()","Checking a stripped copy in the condition leaves the original label unchanged. Remove surrounding spaces in the output too."],
    /* 41 */ ["v is not None","v","Zero is a real reading even though its truth value is false. Exclude just the missing marker before conversion."],
    /* 42 */ ["len(data)","len(set(data))","Both eights contribute to the sum. The divisor must count all three observations even when two share a value."],
    /* 43 */ ["median([","max([","Order the readings first. Three and five share the middle so their average is four. The largest reading is an extreme."],
    /* 44 */ ["x // 10","round(x / 10)","Nine belongs to the interval from zero through nine. Rounding to the nearest ten pushes it across the boundary."],
    /* 45 */ ["k == 'A'","k != 'A'","Mark the rows for A first. The first and last belong together even with B in between."],
    /* 46 */ ["** 2","** 1","The deviations are minus two and plus two. They cancel when added directly. Squaring makes both contributions positive."],
    /* 47 */ ["5 - low","5","Translate the minimum to zero before dividing by the range. Five is halfway from two to eight."],
    /* 48 */ [" / 2"," / 3","Three measures the entire series. Each window uses only two readings. Count the observations in each numerator."],
    /* 49 */ ["if r['id'] in labels","if r['id'] not in labels","Only the second row has a label. Check membership before evaluating the lookup to avoid a missing key error."],
    /* 50 */ ["v is not None","v","A peak of four still looks correct if the filter loses zero. Check the count independently to catch that loss."],
    /* 51 */ ["rows[2:]","rows[1:]","Place a divider before c. Both slices must meet there. Overlap leaks a training example into evaluation."],
    /* 52 */ ["min(counts","max(counts","Both labels have three votes. The first parts of their keys tie. Pick the alphabetically earlier label to break the tie."],
    /* 53 */ ["+ bias","- bias","Try zero first. It cancels the slope term and exposes the intercept. The line should cross the vertical axis at positive one."],
    /* 54 */ ["abs(a - p)","(a - p)","One prediction is two too high and the other one too low. Signed errors partly cancel. Measure each size before averaging."],
    /* 55 */ ["a**2 for a in dx","b**2 for b in dy","Slope measures change in y per unit of x. Its denominator measures spread along x. Swapping the variable changes the scale."],
    /* 56 */ [">= 0.5","> 0.5","Scores above and below half behave identically under both rules. Exactly half must qualify as positive."],
    /* 57 */ ["names[0,1]","names[1,0]","Read actual class first and predicted class second. A positive prediction for a negative example is a false alarm."],
    /* 58 */ ["tp + fp","tp + fn","Precision considers predicted positives including false alarms. Recall considers actual positives including misses. Here the denominators differ."],
    /* 59 */ ["(p[1]-3)**2","(p[1]-3)**2*0","Both points are one unit away horizontally. Only vertical distance separates them. Ignoring it makes input order decide a false tie."],
    /* 60 */ ["sum(train)","sum([5, 2])","Cover the test readings when making a forecast. Only two and four are known at that point. Using future measurements leaks information."],
    /* 61 */ ["x*y","x+y","Pair coordinates before adding. The pairs contribute eight and three. Multiplication lets one coordinate weight the other."],
    /* 62 */ ["3**2","3","Think of a right triangle. Both legs contribute squared lengths. Nine plus sixteen gives twenty-five before taking the square root."],
    /* 63 */ ["max(0","min(0","The input falls two units below zero. A rectified unit suppresses negatives while preserving positive values. Zero is the floor."],
    /* 64 */ ["sum(weights)","max(weights)","Both exponentials equal one. Equal alternatives must split one unit of probability. Dividing by the largest gives each a full unit."],
    /* 65 */ ["weight - 0.1","weight + 0.1","Six exceeds the target five. The positive gradient of four points uphill. Reduce the weight by four tenths."],
    /* 66 */ ["label*x","x","A negative label should push each active weight down by one. Dropping the sign pushes both coordinates the wrong way."],
    /* 67 */ ["min(range","max(range","Seven lies six units from the first center and two from the second. Choose the index with smaller distance."],
    /* 68 */ ["i == 0","i == 1","Each coordinate is followed by its assignment. The nine belongs elsewhere and cannot pull the center of cluster zero toward it."],
    /* 69 */ ["-values[a], a","-values[a], len(a)","The values tie. Both names have equal length so comparing lengths silently favors insertion order. Compare names alphabetically."],
    /* 70 */ ["max([2","min([2","Use the best next action. Its value of four discounts to two. Add the immediate reward before updating the estimate."],
    /* 71 */ [".lower()",".upper()","Normalize both spellings to the lowercase vocabulary form. Extracting words alone only removes punctuation."],
    /* 72 */ ["words, 1","words, 0","Reserve zero for unknown words. Giving cat that same ID makes it indistinguishable from an unseen token."],
    /* 73 */ ["get(t, 0)","get(t, 1)","The middle word is unknown. Reusing the ID for red would make all three positions indistinguishable."],
    /* 74 */ ["setdefault","get","Both can supply an empty dictionary. Only one attaches that new row to the outer mapping. Check where the update becomes visible."],
    /* 75 */ ["-row[t]","row[t]","The smallest tuple wins. Negating the counts makes the most frequent continuation sort first while preserving alphabetical tie breaking."],
    /* 76 */ ["-limit:",":limit","Keep recent words in their original order. Count two places back from the end and keep everything from there onward."],
    /* 77 */ ["len(text),2","len(text),3","Each chunk covers two characters. Advancing three skips a letter between chunks. Join the pieces to locate the gap."],
    /* 78 */ ["len(rows)","1","Each coordinate averages across tokens. The first column adds to six across two rows. A sum grows with repeated words."],
    /* 79 */ ["0.5,0.5","0.75,0.25","Equal attention gives each vector half the weight. The first contributes only to the first coordinate and the second only to the second."],
    /* 80 */ ["+= 1","+= 2","There is one transition from go to home. A counter starts unseen pairs at zero. Add just one observation."],
    /* 81 */ ["len(tokens)","len(set(tokens))","Four positions contain three distinct words. Divide by positions so the shares add to one including both appearances of a."],
    /* 82 */ ["set(doc)","doc","A posting records presence. Two mentions in one document still produce just one document ID. Deduplicate within each document."],
    /* 83 */ ["query & set(d)","query - set(d)","Missing words measure what a document lacks. Reward shared words so the document covering both terms gets the most negative sorting key."],
    /* 84 */ ["'b'], 1","'b'], 2","The first result has rank one. A second-place hit earns one half. Starting later discounts even a perfect first result."],
    /* 85 */ [".split()",".split('x')","Measure the budget in words. Splitting on a missing delimiter treats the entire phrase as one unit."],
    /* 86 */ ["'\\n'","' '","Build two lines with one separator. A space leaves both words on the same line. The newline escape creates a line break."],
    /* 87 */ ["'name'), str","'name'), int","The outer object has the right shape. Check the field separately. Ada is text."],
    /* 88 */ ["{1, 2, 3}","{1, 2}","All cited IDs must appear in the evidence. Restore the full evidence set so the third source can be recognized."],
    /* 89 */ ["tuple(['a', 2])","tuple([2, 'a'])","The cache key is ordered. Use the same field order for reading as for saving."],
    /* 90 */ ["query & set","query | set","Blue occurs on both sides. Count only shared words. A union includes sky and sea as well."],
    /* 91 */ ["words[0]","words[-1]","After normalization the first word is the command. The next word is its argument. Routing by argument selects the wrong tool."],
    /* 92 */ ["type(args.get('n')) is int","isinstance(args.get('n'), int)","Booleans subclass integers in Python. A count field must reject True even though arithmetic treats it like one. Check the exact type."],
    /* 93 */ ["operator.mul","operator.add","Trace the lookup before the call. The key times should select multiplication. Addition takes the same arguments but performs a different operation."],
    /* 94 */ ["'user', 'assistant'","'user', 'tool'","Preserve the human request and assistant response. Remove the internal tool event while keeping conversation order."],
    /* 95 */ ["['read']","['read', 'write']","The pending step needs only read. Adding the unrelated write requirement blocks work that could already proceed."],
    /* 96 */ ["if ok:","if not ok:","The first call fails and the second succeeds. Count the success and stop before consuming the third outcome."],
    /* 97 */ ["a in allowed","a not in allowed","Only read can proceed automatically. Send needs review. Reversing the condition grants permission to the wrong action."],
    /* 98 */ ["state, 'start'","state, 'stop'","A transition depends on state and event together. The idle machine receives start. Unknown events leave it idle."],
    /* 99 */ ["not e['ok']","not e","A nonempty record is true even when its success flag is false. Inspect the field inside each record."],
    /* 100 */ ["keys[:budget]","keys","The missing b consumes an attempt. Limit attempts before discarding missing notes or the third lookup repeats the first result."]
];
function workshopUnit(id){
    if(id<=10)return foundations[id-1];
    const [,title,goal,fix,output]=dayPreparation[id-1];
    const [correct,fault,why]=repairs[id-11];
    return {title,repair:goal+' Correct the faulty example to produce the expected output. Keep the supplied data unless the explanation identifies an input error.',bug:fix.replace(correct,fault),fix,why,checks:[['',output]],reflect:why};
}
function foundationReading(id){
    if(id>10){
        const u=workshopUnit(id);
        return '<section class="foundation"><h3>Find the mistake</h3><pre>'+esc(u.bug)+'</pre><p>Predict the output or error. Which step changed from the worked example?</p>'+
          '<details><summary>Walk through the mistake</summary><p>'+esc(u.why)+'</p></details>'+
          '<div class="studyLinks"><a href="#workshop/'+id+'/repair">Fix the program</a><a href="#practice/'+(8652+id)+'">Build it yourself</a></div></section>';
    }
    const unit=foundations[id-1];
    if(!unit)return '';
    return '<section class="foundation"><h3>'+esc(unit.title)+'</h3><p>'+esc(unit.goal)+'</p><p>'+esc(unit.explain)+'</p>'+
      '<h3>Trace the code</h3><pre>'+esc(unit.bug)+'</pre><p>'+esc(unit.predict)+'</p>'+
      '<details><summary>Check your prediction</summary><p>'+esc(unit.why)+'</p><p>'+esc(unit.trace)+'</p></details>'+
      '<h3>What to watch for</h3><p>'+esc(unit.mistake)+'</p><div class="studyLinks">'+
      '<a href="#workshop/'+id+'/repair">Fix the program</a><a href="#workshop/'+id+'/build">Build it yourself</a></div></section>';
}
function foundationPayload(code,examples) {
    // Keep stdin local to each run. Count spaces and blank lines in the output.
    const wrapper='def solve(lines):\n    import io, contextlib, sys\n    output = io.StringIO()\n    old = sys.stdin\n    try:\n        sys.stdin = io.StringIO(lines)\n        with contextlib.redirect_stdout(output):\n            exec(compile('+JSON.stringify(code)+', "practice.py", "exec"), {"__name__":"__main__"})\n    finally:\n        sys.stdin = old\n    return output.getvalue().removesuffix("\\n")';
    return {day:2,code:wrapper,cases:examples.map(([lines,expected])=>({args:[lines?lines+'\n':''],expected}))};
}
function workshopView(id,mode){
    const u=workshopUnit(id), build=id<=10&&mode==='build';
    const transfer=id<=10?'#workshop/'+id+'/build':'#practice/'+(8652+id);
    const starter=build?u.start:u.bug, tests=build?u.cases:u.checks;
    const key='pyground-workshop-v1-'+(window.offlineStudio.account?.uid||'guest')+'-'+id+(build?'-build':'-repair');
    const input=lines=>lines?lines.split('\n').map(v=>'│'+v+'│').join('\n'):'No input';
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body">'+
      '<a class="button" href="#day/'+id+'">← Day '+id+'</a><h1>'+esc(u.title)+'</h1>'+
      '<div class="studyLinks chapterTabs">'+['repair','build'].map(m=>'<a href="'+(m==='build'?transfer:'#workshop/'+id+'/repair')+'"'+(m===(build?'build':'repair')?' aria-current="page"':'')+'>'+(m==='build'?'Build it yourself':'Fix the program')+'</a>').join('')+'</div>'+
      '<p>'+esc(build?u.build:u.repair)+'</p>'+(id>1&&id<=10?'<p>Each input() reads one line automatically. The bars mark the edges of the input and are not part of it. Omit prompts.</p>':'')+
      '<section class="experiment"><h2>Example</h2><pre>'+esc(input(tests[0][0])+'\nExpected output\n'+tests[0][1])+'</pre>'+
      '<label>Workshop code<textarea spellcheck="false" rows="9" maxlength="16000" id="workCode"></textarea></label>'+
      '<button id="workRun">Check my program</button> <button id="workReset">Restore starter</button>'+
      '<pre role="status" id="workOutput">Shift+Enter runs your code. Drafts stay on this device.</pre></section>'+
      '<details><summary>Explain one solution</summary><pre>'+esc(build?u.answer:u.fix)+'</pre><p>'+esc(build?u.reflect:u.why)+'</p></details>'+
      '<div class="studyLinks">'+(build?'<a href="#day/'+id+'">Return to the main challenge</a>':'<a href="'+transfer+'">Next · Build it yourself</a>')+'</div></div></section>';
    const editor=$('#workCode'),run=$('#workRun'),out=$('#workOutput');
    editor.value=localStorage.getItem(key)??starter;
    editor.oninput=()=>{try{localStorage.setItem(key,editor.value)}catch{out.textContent='Storage unavailable. Copy your code before leaving.'}};
    window.pygroundAutocomplete?.attach(editor);
    window.pygroundEditor?.attach(editor);
    $('#workReset').onclick=()=>{if(confirm('Replace your workshop draft?')){editor.value=starter;editor.dispatchEvent(new Event('input'));out.textContent='Starter restored.'}};
    editor.onkeydown=e=>{if(e.key==='Enter'&&e.shiftKey&&!e.isComposing){e.preventDefault();run.click()}};
    run.onclick=async()=>{
        run.disabled=true;
        const code=editor.value;
        out.textContent='Checking your program…';
        try{
            const rows=await window.pygroundRunner.run(foundationPayload(code,tests));
            if(rows.length!==tests.length)throw Error('Incomplete run. Please retry.');
            const i=rows.findIndex(r=>!r.passed);
            if(editor.value!==code){out.textContent='Code changed. Run again.';return}
            out.textContent=i<0?(rows.length===1?'Check passed. ':'All '+rows.length+' checks passed. ')+u.reflect:
              'Check '+(i+1)+' of '+rows.length+'\n'+input(tests[i][0])+'\nExpected\n'+tests[i][1]+'\n'+(rows[i].error||'Your output as a Python string\n'+rows[i].actual)+'\n'+(build?'Trace the first difference on paper.':u.why);
        }catch(err){out.textContent=err.message}finally{run.disabled=false}
    };
    window.scrollTo(0,0);
}
