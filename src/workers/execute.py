"""One submission. Only raw outputs leave the interpreter. No verdicts here."""
import json
import math


def portable(v):
    if v is None or type(v) in (str, bool, int):
        return v
    if type(v) is float and math.isfinite(v):
        return v
    if type(v) is list:
        return [portable(item) for item in v]
    if type(v) is dict and all(type(key) is str for key in v):
        return {key: portable(item) for key, item in v.items()}
    raise TypeError("Use a finite number, string, boolean, None, list or dictionary with string keys.")


class Capture:
    def __init__(self):
        self.value = ""

    def write(self, s):
        self.value += s[:max(0, 4096-len(self.value))]
        return len(s)

    def flush(self):
        pass


def execute(payload):
    import ast
    import contextlib
    import copy
    import traceback
    results = []
    for case in payload["cases"]:
        captured = Capture()
        arguments = case["args"]
        sample = payload.get("python_sample")
        if sample is not None:
            try:
                if payload["day"] != 1:
                    expr = ast.parse(sample["call"].strip(), mode="eval").body
                    if not (isinstance(expr, ast.Call) and isinstance(expr.func, ast.Name)
                            and expr.func.id == "solve" and not expr.keywords and len(expr.args) == len(arguments)):
                        raise ValueError()
                    arguments = [ast.literal_eval(node) for node in expr.args]
                expected = portable(ast.literal_eval(sample["expected"].strip()))
            except (ValueError, SyntaxError, KeyError, TypeError, AttributeError):
                results.append({"call": sample.get("call", ""), "expected_text": sample.get("expected", ""),
                                "error": "Invalid testcase. Use the example’s solve(...) call with literal arguments and a Python value for expected output. Write strings in quotes and use True, False, or None."})
                continue
        row = {"call": "No input" if payload["day"] == 1 else "solve(" + ", ".join(map(repr, arguments)) + ")"}
        if sample is not None:
            row.update(sample_value=expected, expected_text=repr(expected))
        try:
            env = {"__name__": "__main__"}
            with contextlib.redirect_stdout(captured), contextlib.redirect_stderr(captured):
                exec(compile(payload["code"], "practice.py", "exec"), env)
                if payload["day"] == 1:
                    value = captured.value.rstrip("\r\n")
                else:
                    value = env["solve"](*copy.deepcopy(arguments))
            row["value"] = portable(value)
            row["actual"] = repr(value)[:1500]
        except BaseException as err:
            frames = [f for f in traceback.extract_tb(err.__traceback__) if f.filename == "practice.py"]
            line = getattr(err, "lineno", None) or (frames[-1].lineno if frames else None)
            row.update(error=f"{type(err).__name__}: {err}"[:1600] + (f" (line {line})" if line else ""))
        row["output"] = captured.value
        results.append(row)
    return json.dumps(results, allow_nan=False)
