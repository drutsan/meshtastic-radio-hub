#!/bin/sh
# The path profile's diffraction loss against an independent reference: scripts/test_profile_p526.js prints the page's
# profile and loss for synthetic and real paths, and the Python below, written straight from the equations of
# ITU-R P.526-16 (§ 4.5 complete method, § 3.2 spherical Earth, § 3.1.1 first term), recomputes each loss. The
# reference checks itself first: on a smooth path it must give the spherical-Earth loss, which must match
# ITU-R P.452-18 § 4.2.2 (the same method in other units), and on a single ridge its Bullington point must give
# the knife-edge loss of P.526 § 4.1 for that ridge.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
SRC=pages/lora-path-profile/src
FILES=$(ls "$SRC"/*.js | grep -v render)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
"$JSC" scripts/jsc_stub.js shared/radio.js $FILES scripts/test_profile_p526.js > "$T/cases.jsonl"
python3 -I - "$T/cases.jsonl" <<'EOF'
import json
import math
import sys

# Ground for the spherical-Earth part: average land (as P.452-18 § 4.2.2.1 sets it), vertical polarisation.
EPS, SIGMA = 22.0, 0.003
C = 299.792458  # wavelength (m) = C / f (MHz)


def J(v):  # P.526 eq. (31), zero for v at or below -0.78
    return 6.9 + 20 * math.log10(math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1) if v > -0.78 else 0.0


# ---- ITU-R P.526-16 ----

def bullington(d, h, hts, hrs, lam, re):
    """§ 4.5.1. d km and h m for profile points 1..n (here d[0]..d[n-1]); hts, hrs m above sea level; lam m; re km.
    Returns (Lb, Luc, d of the Bullington point or None for line of sight)."""
    n = len(d)
    dt = d[n - 1]
    ce = 1 / re
    mid = range(1, n - 1)  # i = 2 .. n - 1
    stim = max([(h[i] + 500 * ce * d[i] * (dt - d[i]) - hts) / d[i] for i in mid], default=-math.inf)  # (49)
    str_ = (hrs - hts) / dt  # (50)
    if stim < str_:  # case 1: line of sight
        vmax = max([(h[i] + 500 * ce * d[i] * (dt - d[i]) - (hts * (dt - d[i]) + hrs * d[i]) / dt)
                    * math.sqrt(0.002 * dt / (lam * d[i] * (dt - d[i]))) for i in mid], default=-math.inf)  # (51)
        luc, db = J(vmax), None  # (52)
    else:  # case 2: trans-horizon
        srim = max((h[i] + 500 * ce * d[i] * (dt - d[i]) - hrs) / (dt - d[i]) for i in mid)  # (53)
        db = (hrs - hts + srim * dt) / (stim + srim)  # (54)
        vb = (hts + stim * db - (hts * (dt - db) + hrs * db) / dt) * math.sqrt(0.002 * dt / (lam * db * (dt - db)))  # (55)
        luc = J(vb)  # (56)
    return luc + (1 - math.exp(-luc / 6)) * (10 + 0.02 * dt), luc, db  # (57)


def first_term(dkm, h1, h2, f, ae):
    """§ 3.1.1 in practical units: d km, h m, f MHz, ae km. Loss in dB, the negative of eq. (13)."""
    kh = 0.36 * (ae * f) ** (-1 / 3) * ((EPS - 1) ** 2 + (18000 * SIGMA / f) ** 2) ** (-1 / 4)  # (11a)
    k = kh * (EPS ** 2 + (18000 * SIGMA / f) ** 2) ** 0.5  # (12a), vertical
    beta = (1 + 1.6 * k ** 2 + 0.67 * k ** 4) / (1 + 4.5 * k ** 2 + 1.53 * k ** 4)  # (16)
    x = 2.188 * beta * f ** (1 / 3) * ae ** (-2 / 3) * dkm  # (14a)
    fx = 11 + 10 * math.log10(x) - 17.6 * x if x >= 1.6 else -20 * math.log10(x) - 5.6488 * x ** 1.425  # (17a), (17b)

    def g(hm):
        y = 9.575e-3 * beta * f ** (2 / 3) * ae ** (-1 / 3) * hm  # (15a)
        b = beta * y  # (18b)
        gy = 17.6 * (b - 1.1) ** 0.5 - 5 * math.log10(b - 1.1) - 8 if b > 2 else 20 * math.log10(b + 0.1 * b ** 3)  # (18), (18a)
        return max(gy, 2 + 20 * math.log10(k))

    return -(fx + g(h1) + g(h2))


def sphere(dkm, h1, h2, f, ae_km):
    """§ 3.2 in self-consistent units (m)."""
    d, ae, lam = dkm * 1000, ae_km * 1000, C / f
    dlos = math.sqrt(2 * ae) * (math.sqrt(h1) + math.sqrt(h2))  # (21)
    if d >= dlos:
        return first_term(dkm, h1, h2, f, ae_km)
    c = (h1 - h2) / (h1 + h2)  # (22d)
    m = d ** 2 / (4 * ae * (h1 + h2))  # (22e)
    arg = max(-1.0, min(1.0, 3 * c / 2 * math.sqrt(3 * m / (m + 1) ** 3)))
    b = 2 * math.sqrt((m + 1) / (3 * m)) * math.cos(math.pi / 3 + math.acos(arg) / 3)  # (22c)
    d1 = d / 2 * (1 + b)  # (22a)
    d2 = d - d1  # (22b)
    hc = ((h1 - d1 ** 2 / (2 * ae)) * d2 + (h2 - d2 ** 2 / (2 * ae)) * d1) / d  # (22)
    hreq = 0.552 * math.sqrt(d1 * d2 * lam / d)  # (23)
    if hc > hreq:
        return 0.0
    aem = 0.5 * (d / (math.sqrt(h1) + math.sqrt(h2))) ** 2  # (24)
    ah = first_term(dkm, h1, h2, f, aem / 1000)
    return 0.0 if ah < 0 else (1 - hc / hreq) * ah  # (25)


def complete(d, h, hts, hrs, f, re):
    """§ 4.5.2: the diffraction loss for a general terrestrial path, and its parts."""
    n = len(d)
    dt = d[n - 1]
    lam = C / f
    lba = bullington(d, h, hts, hrs, lam, re)[0]
    v1 = sum((d[i] - d[i - 1]) * (h[i] + h[i - 1]) for i in range(1, n))  # (58)
    v2 = sum((d[i] - d[i - 1]) * (h[i] * (2 * d[i] + d[i - 1]) + h[i - 1] * (d[i] + 2 * d[i - 1])) for i in range(1, n))  # (59)
    hstip = (2 * v1 * dt - v2) / dt ** 2  # (60a)
    hsrip = (v2 - v1 * dt) / dt ** 2  # (60b)
    mid = range(1, n - 1)
    hobi = {i: h[i] - (hts * (dt - d[i]) + hrs * d[i]) / dt for i in mid}  # (61d)
    hobs = max(hobi.values(), default=-math.inf)  # (61a)
    if hobs <= 0:
        hstp, hsrp = hstip, hsrip  # (62a), (62b)
    else:
        aobt = max(hobi[i] / d[i] for i in mid)  # (61b)
        aobr = max(hobi[i] / (dt - d[i]) for i in mid)  # (61c)
        gt, gr = aobt / (aobt + aobr), aobr / (aobt + aobr)  # (62e), (62f)
        hstp, hsrp = hstip - hobs * gt, hsrip - hobs * gr  # (62c), (62d)
    hst = h[0] if hstp > h[0] else hstp  # (63a), (63b)
    hsr = h[n - 1] if hsrp > h[n - 1] else hsrp  # (63c), (63d)
    hts1, hrs1 = hts - hst, hrs - hsr  # (64a), (64b)
    lbs = bullington(d, [0.0] * n, hts1, hrs1, lam, re)[0]
    lsph = sphere(dt, hts1, hrs1, f, re)  # (65a), (65b)
    return lba + max(lsph - lbs, 0), dict(lba=lba, lbs=lbs, lsph=lsph, h1=hts1, h2=hrs1)  # (66)


# ---- ITU-R P.452-18 § 4.2.2, the same spherical-Earth method in km and GHz, for the cross-check ----

def p452_dft(d, hte, hre, fg, adft):  # § 4.2.2.1, land
    kh = 0.036 * (adft * fg) ** (-1 / 3) * ((EPS - 1) ** 2 + (18 * SIGMA / fg) ** 2) ** (-1 / 4)  # (30a)
    kv = kh * (EPS ** 2 + (18 * SIGMA / fg) ** 2) ** 0.5  # (30b)
    bdft = (1 + 1.6 * kv ** 2 + 0.67 * kv ** 4) / (1 + 4.5 * kv ** 2 + 1.53 * kv ** 4)  # (31)
    x = 21.88 * bdft * (fg / adft ** 2) ** (1 / 3) * d  # (32)
    yt = 0.9575 * bdft * (fg ** 2 / adft) ** (1 / 3) * hte  # (33a)
    yr = 0.9575 * bdft * (fg ** 2 / adft) ** (1 / 3) * hre  # (33b)
    fx = 11 + 10 * math.log10(x) - 17.6 * x if x >= 1.6 else -20 * math.log10(x) - 5.6488 * x ** 1.425  # (34)

    def g(y):
        b = bdft * y  # (36)
        gy = 17.6 * (b - 1.1) ** 0.5 - 5 * math.log10(b - 1.1) - 8 if b > 2 else 20 * math.log10(b + 0.1 * b ** 3)  # (35)
        return max(gy, 2 + 20 * math.log10(kv))

    return -fx - g(yt) - g(yr)  # (37)


def p452_dsph(d, hte, hre, fg, ap):  # § 4.2.2
    lam = 0.299792458 / fg
    dlos = math.sqrt(2 * ap) * (math.sqrt(0.001 * hte) + math.sqrt(0.001 * hre))  # (23)
    if d >= dlos:
        return p452_dft(d, hte, hre, fg, ap)
    c = (hte - hre) / (hte + hre)  # (25d)
    m = 250 * d ** 2 / (ap * (hte + hre))  # (25e)
    b = 2 * math.sqrt((m + 1) / (3 * m)) * math.cos(math.pi / 3 + 1 / 3 * math.acos(3 * c / 2 * math.sqrt(3 * m / (m + 1) ** 3)))  # (25c)
    dse1 = d / 2 * (1 + b)  # (25a)
    dse2 = d - dse1  # (25b)
    hse = ((hte - 500 * dse1 ** 2 / ap) * dse2 + (hre - 500 * dse2 ** 2 / ap) * dse1) / d  # (24)
    hreq = 17.456 * math.sqrt(dse1 * dse2 * lam / d)  # (26)
    if hse > hreq:
        return 0.0
    aem = 500 * (d / (math.sqrt(hte) + math.sqrt(hre))) ** 2  # (27)
    ldft = p452_dft(d, hte, hre, fg, aem)
    return 0.0 if ldft < 0 else (1 - hse / hreq) * ldft  # (28)


fails = 0


def check(name, cond, detail=''):
    global fails
    if cond:
        print('ok   ' + name)
    else:
        fails += 1
        print('FAIL ' + name + (': ' + detail if detail else ''))


cases = [json.loads(line) for line in open(sys.argv[1])]
check('the page printed the cases', len(cases) >= 13, str(len(cases)))
for c in cases:
    d, h, f, re = c['d'], c['h'], c['f'], 6371 * c['k']
    hts, hrs = h[0] + c['ha'], h[-1] + c['hb']
    want, parts = complete(d, h, hts, hrs, f, re)
    # The reference checks itself on the shapes whose answer is known from elsewhere.
    if c['kind'] == 'smooth':
        check(c['name'] + ': the ground is smooth', max(h) == min(h))
        p452 = p452_dsph(d[-1], parts['h1'], parts['h2'], f / 1000, re)
        check(c['name'] + ': reference = spherical-Earth loss (P.526 § 4.5)', abs(want - parts['lsph']) < 1e-9 and parts['lsph'] > 0, str(parts))
        # P.452 rounds 0.552·√1000 to 17.456 in eq. (26), worth about 1e-4 dB here.
        check(c['name'] + ': reference = P.452-18 § 4.2.2', abs(parts['lsph'] - p452) < 1e-3, '%.6f != %.6f' % (parts['lsph'], p452))
    if c['kind'] == 'ridge':
        top = max(range(len(h)), key=lambda i: h[i])
        d1, d2 = d[top] * 1000, (d[-1] - d[top]) * 1000
        over = h[top] + d1 * d2 / (2 * re * 1000) - (hts * d2 + hrs * d1) / (d1 + d2)  # ridge top above the line, m
        nu = over * math.sqrt(2 / (C / f) * (1 / d1 + 1 / d2))  # P.526 eq. (26)
        lb, luc, db = bullington(d, h, hts, hrs, C / f, re)
        check(c['name'] + ': one sample high', sum(1 for x in h if x > 0) == 1)
        check(c['name'] + ': Bullington knife edge = P.526 § 4.1 knife edge on the ridge', abs(luc - J(nu)) < 1e-9 and (db is None or abs(db - d[top]) < 1e-9), 'Luc %.6f, J(v) %.6f, db %s' % (luc, J(nu), db))
    if c['kind'] == 'clutter':
        check(c['name'] + ': the samples beside the antenna are used', d[1] < 0.05, str(d[1]))
        if c['cb']:
            check(c['name'] + ': the ground under the antennas is the surface minus the trees', h[0] == h[1] - c['ca'] and h[-1] == h[-2] - c['cb'], '%s %s %s %s' % (h[0], h[1], h[-2], h[-1]))
    if c['kind'] == 'clear':
        check(c['name'] + ': reference is 0 dB', want == 0, str(want))
    if c['kind'] == 'lowland':
        check(c['name'] + ': roughly 50 dB', 45 < want < 60, '%.2f' % want)
    check('%s: page %.3f dB = P.526-16 %.3f dB' % (c['name'], c['loss'], want), abs(c['loss'] - want) < 1e-6)

print(str(fails) + ' failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
EOF
