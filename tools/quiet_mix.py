# Creator: Hintergrundgeräusche + SFX waren zu laut, zu lang und zu oft.
# quiet(m) dämpft einen audio_kit.Mix: Rausch-Betten ×BED, Effekte ×FX, Effekte max. MAXD s lang,
# und nach jedem Effekt GAP s Pause (alles, was zu dicht folgt, fällt weg).
BED, FX, MAXD, GAP = 0.25, 0.45, 0.8, 1.6

def quiet(m):
    last = [-99.0]
    def ok(t):
        if t - last[0] < GAP: return False
        last[0] = t; return True
    for name in ("room_bed", "rain_bed", "wind_bed", "street_bed", "air_bed", "drone"):
        orig = getattr(m, name)
        setattr(m, name, lambda k, o=orig: o([(a, b * BED) for a, b in k]))
    sfx, nb, wh = m.sfx, m.nb, m.whoosh
    m.sfx = lambda name, t, pitch=1., lp=6000, g=.5, pan=0., wet=.25: ok(t) and sfx(name, t, pitch, lp, g * FX, pan, wet)
    m.nb = lambda t, lo, hi, d, a, r, g, p=0: ok(t) and nb(t, lo, hi, min(d, MAXD), min(a, MAXD / 3), min(r, MAXD / 2), g * FX, p)
    m.whoosh = lambda t, pan=0, d=1.1, g=.42: ok(t) and wh(t, pan, min(d, MAXD), g * FX)
    return m

if __name__ == "__main__":  # Selbsttest: zu dichte Effekte fallen weg, Pegel sinkt
    class F:
        def __init__(s): s.c = []
        def sfx(s, *a): s.c.append(("sfx", a))
        def nb(s, *a): s.c.append(("nb", a))
        def whoosh(s, *a): s.c.append(("wh", a))
        def street_bed(s, k): s.c.append(("bed", k))
    f = F(); f.room_bed = f.rain_bed = f.wind_bed = f.air_bed = f.drone = f.street_bed
    quiet(f); f.sfx("x", 1.0); f.sfx("x", 1.5); f.whoosh(4.0, 0, 3.0, .4); f.street_bed([(0, 1.0)])
    assert [c[0] for c in f.c] == ["sfx", "wh", "bed"] and f.c[1][1][2] == MAXD and f.c[2][1] == [(0, BED)], f.c
    print("ok")
