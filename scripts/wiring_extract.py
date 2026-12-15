#!/usr/bin/env python3
"""Extract DIY build pin maps from a Meshtastic firmware checkout for the wiring page.

Each PlatformIO env in scripts/wiring_envs.json is run through the C preprocessor exactly as its
build flags say (so #ifdef branches resolve as in the real build), pin macros are resolved to
numbers, and every value keeps the file and line that defined it. Raspberry Pi (meshtasticd)
radio configs are read from bin/config.d. The result is written to pages/meshtastic-wiring/src/2-pins.js.

Usage: python3 scripts/wiring_extract.py [--firmware ../fw-upstream]
"""
import argparse
import ast
import configparser
import glob
import json
import re
import shlex
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = 'pages/meshtastic-wiring/src/2-pins.js'
ENV_LIST = ROOT / 'scripts' / 'wiring_envs.json'
FLASHER_LEVELS = ('release', 'pr')
WANTED = re.compile(r'^(LORA_\w+|SX126X_\w+|SX128X_\w+|RF95_\w+|LR11X0_\w+|LR1121_\w+|PIN_WIRE_\w+|I2C_\w+|GPS_\w+|PIN_GPS_\w+|'
                    r'BUTTON_PIN\w*|PIN_BUZZER|BATTERY_PIN|ADC_MULTIPLIER|PIN_SPI_\w+|PIN_3V3_EN|PIN_LED\d*|LED_PIN|LED_POWER|'
                    r'LED_STATE_ON|PIN_SERIAL1_\w+|USE_\w+|HAS_SCREEN|HAS_GPS|EXT_NOTIFY_OUT|PIN_EINK_\w+|ETH_\w+|PIN_ETH\w*|'
                    r'W5500_\w+|EBYTE_\w+|E22_\w+|HW_SPI1_DEVICE|SPI_\w+|PIN_POWER_EN|VEXT_\w+|TCXO_OPTIONAL)$')
NC = 'RADIOLIB_NC'


# ---------- PlatformIO configuration ----------

def load_ini(fw):
    fw = Path(fw).resolve()
    cp = configparser.ConfigParser(interpolation=None, strict=False, comment_prefixes=(';', '#'),
                                   inline_comment_prefixes=(';', '#'), allow_no_value=True)
    cp.optionxform = str
    main = fw / 'platformio.ini'
    cp.read(main)
    extra = cp.get('platformio', 'extra_configs', fallback='')
    files = []
    for pattern in extra.split():
        files += sorted(glob.glob(str(fw / pattern)))
    cp.read(files)
    return cp


def option(cp, section, key, seen=()):
    """Value of key in section, following PlatformIO 'extends' and the [env] defaults."""
    if section in seen:
        return None
    if cp.has_section(section) and cp.has_option(section, key):
        return cp.get(section, key)
    if cp.has_section(section) and cp.has_option(section, 'extends'):
        for parent in cp.get(section, 'extends').replace(',', ' ').split():
            v = option(cp, parent, key, seen + (section,))
            if v is not None:
                return v
    if section.startswith('env:') and cp.has_section('env') and cp.has_option('env', key):
        return cp.get('env', key)
    return None


def expand(cp, text, depth=0):
    if text is None:
        return ''
    if depth > 20:
        raise ValueError('interpolation too deep')

    def sub(m):
        ref = m.group(1)
        if ref.startswith('sysenv.') or ref.startswith('this.'):
            return ''
        sec, _, key = ref.rpartition('.')
        return expand(cp, option(cp, sec, key), depth + 1)
    return re.sub(r'\$\{([^}]+)\}', sub, text)


def flags(cp, env):
    """(-D defines as {name: value}, -U names, -I dirs) for one env, in build order."""
    text = expand(cp, option(cp, f'env:{env}', 'build_flags'))
    defines, undef, incs = {}, [], []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith('!'):
            continue
        try:
            toks = shlex.split(line)
        except ValueError:
            toks = line.split()
        i = 0
        while i < len(toks):
            t = toks[i]
            for flag in ('-D', '-U', '-I'):
                if t.startswith(flag):
                    arg = t[2:] or (toks[i + 1] if i + 1 < len(toks) else '')
                    if not t[2:]:
                        i += 1
                    if flag == '-D':
                        name, _, val = arg.partition('=')
                        defines[name] = val
                        if name in undef:
                            undef.remove(name)
                    elif flag == '-U':
                        defines.pop(arg, None)
                        undef.append(arg)
                    else:
                        incs.append(arg)
                    break
            i += 1
    return defines, undef, incs


def env_info(fw, env, cp=None):
    fw = Path(fw).resolve()
    cp = cp or load_ini(fw)
    sec = f'env:{env}'
    if not cp.has_section(sec):
        raise KeyError(f'no PlatformIO env {env}')
    _, _, incs = flags(cp, env)
    variant = None
    for d in incs:
        d = d.strip('"').rstrip('/')
        if d.startswith('variants/') and (fw / d / 'variant.h').exists():
            variant = f'{d}/variant.h'
            break
    if variant is None:
        raise ValueError(f'{env}: no variant.h on the include path')
    level = option(cp, sec, 'board_level')
    display = option(cp, sec, 'custom_meshtastic_display_name')
    # The web flasher lists a board only when the build names it (custom_meshtastic_display_name and the rest of
    # its device entry): a release build without one, such as pico2, is in the release files but not in the flasher.
    return {'display': display, 'level': level, 'flasher': level in FLASHER_LEVELS and display is not None, 'variant': variant}


# ---------- preprocessor ----------

def preprocess(fw, env, cp):
    defines, undef, incs = flags(cp, env)
    info = env_info(fw, env, cp)
    with tempfile.TemporaryDirectory() as tmp:
        stub = Path(tmp) / 'stub'
        stub.mkdir()
        src = Path(tmp) / 'probe.c'
        src.write_text('#include "variant.h"\n')
        cmd = ['clang', '-E', '-dD', '-x', 'c', '-I', str(fw / Path(info['variant']).parent)]
        for d in incs:
            cmd += ['-I', str(fw / d.strip('"'))]
        cmd += ['-I', str(stub)]
        cmd += [f'-D{k}={v}' if v else f'-D{k}' for k, v in defines.items()]
        cmd += [f'-U{u}' for u in undef]
        for _ in range(40):
            r = subprocess.run(cmd + [str(src)], capture_output=True, text=True, cwd=fw)
            missing = re.search(r"fatal error: '([^']+)' file not found", r.stderr)
            if r.returncode == 0:
                return r.stdout, info
            if not missing:
                raise RuntimeError(f'{env}: preprocessor failed:\n{r.stderr[-2000:]}')
            p = stub / missing.group(1)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text('')
    raise RuntimeError(f'{env}: too many missing headers')


def macro_table(fw, output):
    """name -> (body, file relative to fw or marker, line) for object-like macros, last definition wins."""
    table, file, line = {}, '', 0
    fw_s = str(fw.resolve()) + '/'
    for raw in output.splitlines():
        m = re.match(r'# (\d+) "([^"]*)"', raw)
        if m:
            line, file = int(m.group(1)), m.group(2)
            file = file[len(fw_s):] if file.startswith(fw_s) else file
            continue
        d = re.match(r'#define ([A-Za-z_]\w*)(\(.*?\))?(?:\s+(.*))?$', raw)
        if d and not d.group(2):
            table[d.group(1)] = ((d.group(3) or '').strip(), file, line)
        u = re.match(r'#undef ([A-Za-z_]\w*)', raw)
        if u:
            table.pop(u.group(1), None)
        line += 1
    return table


# ---------- evaluation ----------

_OPS = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Constant, ast.Name, ast.Load, ast.Add, ast.Sub, ast.Mult, ast.Div,
        ast.FloorDiv, ast.LShift, ast.RShift, ast.BitOr, ast.BitAnd, ast.BitXor, ast.USub, ast.UAdd, ast.Invert)


def evaluate(name, table, depth=0):
    if depth > 30:
        raise ValueError(f'{name}: macro loop')
    if name == NC:
        return None
    body = table[name][0]
    if body == '':
        return True
    if re.fullmatch(r'"[^"]*"', body):
        return body[1:-1]
    expr = re.sub(r'\b(0[xX][0-9a-fA-F]+|\d+)[uUlL]+\b', r'\1', body)
    expr = re.sub(r'\b(\d+\.\d*|\.\d+)[fF]\b', r'\1', expr)
    expr = expr.replace('||', ' or ').replace('&&', ' and ')
    try:
        tree = ast.parse(expr, mode='eval')
    except SyntaxError:
        return body
    if not all(isinstance(n, _OPS) for n in ast.walk(tree)):
        return body

    def ev(n):
        if isinstance(n, ast.Expression):
            return ev(n.body)
        if isinstance(n, ast.Constant):
            return n.value
        if isinstance(n, ast.Name):
            if n.id == NC:
                return None
            if n.id not in table:
                raise KeyError(n.id)
            return evaluate(n.id, table, depth + 1)
        if isinstance(n, ast.UnaryOp):
            v = ev(n.operand)
            if v is None:
                return None
            return {ast.USub: lambda x: -x, ast.UAdd: lambda x: x, ast.Invert: lambda x: ~x}[type(n.op)](v)
        a, b = ev(n.left), ev(n.right)
        if a is None or b is None:
            return None
        ops = {ast.Add: lambda: a + b, ast.Sub: lambda: a - b, ast.Mult: lambda: a * b, ast.Div: lambda: a / b,
               ast.FloorDiv: lambda: a // b, ast.LShift: lambda: a << b, ast.RShift: lambda: a >> b,
               ast.BitOr: lambda: a | b, ast.BitAnd: lambda: a & b, ast.BitXor: lambda: a ^ b}
        return ops[type(n.op)]()
    try:
        return ev(tree)
    except KeyError as e:
        return f'?{e.args[0]}'


def extract_env(fw, env, cp=None):
    """{macro: (value, file, line)} for the wanted macros an env's variant files define."""
    fw = Path(fw).resolve()
    cp = cp or load_ini(fw)
    out, _ = preprocess(fw, env, cp)
    table = macro_table(fw, out)
    pins = {}
    for name, (_, file, line) in table.items():
        if WANTED.match(name) and file.startswith('variants/'):
            pins[name] = (evaluate(name, table), file, line)
    return pins


# ---------- meshtasticd configs ----------

def _scalar(v):
    v = v.strip()
    if v.lower() in ('true', 'false'):
        return v.lower() == 'true'
    if re.fullmatch(r'-?\d+', v):
        return int(v)
    if re.fullmatch(r'-?\d+\.\d+', v):
        return float(v)
    return v.strip('"\'')


def parse_yaml(text):
    """Enough YAML for bin/config.d: nested maps by indentation, '- item' lists, scalars, # comments."""
    root = {}
    stack = [(-1, root, None, None)]  # (indent, container, owner, key in owner)
    for raw in text.splitlines():
        line = '' if raw.lstrip().startswith('#') else re.sub(r'\s+#.*$', '', raw)
        if not line.strip():
            continue
        indent = len(line) - len(line.lstrip())
        body = line.strip()
        while len(stack) > 1 and indent <= stack[-1][0]:
            stack.pop()
        _, node, owner, key = stack[-1]
        if body.startswith('- '):
            if isinstance(node, dict) and not node and owner is not None:
                node = owner[key] = []
                stack[-1] = (stack[-1][0], node, owner, key)
            if isinstance(node, list):
                node.append(_scalar(body[2:]))
            continue
        if not isinstance(node, dict):
            continue
        k, _, val = body.partition(':')
        k = k.strip()
        if val.strip():
            node[k] = _scalar(val)
        else:
            node[k] = {}
            stack.append((indent, node[k], node, k))
    return root


def pi_configs(fw):
    fw = Path(fw).resolve()
    out = {}
    for p in sorted((fw / 'bin' / 'config.d').glob('lora-*.yaml')):
        text = p.read_text()
        data = parse_yaml(text)
        meta = data.get('Meta') or {}
        compat = meta.get('compatible') or []
        if isinstance(compat, dict):
            compat = []
        compat = [str(c) for c in compat]
        if not {'raspberry-pi', 'usb'} & set(compat):
            continue
        out[p.name] = {'name': meta.get('name', p.stem), 'support': meta.get('support', ''), 'compatible': compat,
                       'lora': data.get('Lora') or {}, 'text': text}
    return out


# ---------- output ----------

def collect(fw):
    fw = Path(fw).resolve()
    cp = load_ini(fw)
    commit, date = subprocess.run(['git', '-C', str(fw), 'log', '-1', '--format=%H %cs'], capture_output=True, text=True,
                                  check=True).stdout.split()
    envs = {}
    for env in json.loads(ENV_LIST.read_text()):
        info = env_info(fw, env, cp)
        envs[env] = {**info, 'pins': extract_env(fw, env, cp)}
    return {'fw': {'commit': commit, 'date': date}, 'envs': envs, 'pi': pi_configs(fw)}


def render(data):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    lines = [f'// Generated by scripts/wiring_extract.py from meshtastic/firmware {data["fw"]["commit"][:10]} ({data["fw"]["date"]}). Do not edit.',
             '// PINS[env][MACRO] = [value, line] when defined in ENVS[env].variant, else [value, line, file]. null = RADIOLIB_NC.',
             f'const FW = {j(data["fw"])};', 'const ENVS = {']
    for env, e in sorted(data['envs'].items()):
        lines.append(f'  {j(env)}: {j({k: v for k, v in e.items() if k != "pins"})},')
    lines += ['};', 'const PINS = {']
    for env, e in sorted(data['envs'].items()):
        pins = {n: [v, ln] if f == e['variant'] else [v, ln, f] for n, (v, f, ln) in sorted(e['pins'].items())}
        lines.append(f'  {j(env)}: {j(pins)},')
    lines += ['};', 'const PICONF = {']
    for name, c in sorted(data['pi'].items()):
        lines.append(f'  {j(name)}: {j(c)},')
    lines += ['};', '']
    return '\n'.join(lines)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--firmware', default=str(ROOT.parent / 'fw-upstream'))
    args = ap.parse_args()
    data = collect(Path(args.firmware))
    (ROOT / OUT).parent.mkdir(parents=True, exist_ok=True)
    (ROOT / OUT).write_text(render(data))
    bad = [(env, n, v) for env, e in data['envs'].items() for n, (v, _, _) in e['pins'].items() if isinstance(v, str) and v.startswith('?')]
    print(f'{OUT}: {len(data["envs"])} builds, {len(data["pi"])} Pi/USB configs, firmware {data["fw"]["commit"][:10]} {data["fw"]["date"]}')
    for b in bad:
        print('unresolved:', *b)


if __name__ == '__main__':
    main()
