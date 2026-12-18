SFX = loop("rt", "beach", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("th", "throw", T["weg"], 0.05, 0.6), one("la", "laugh", T["braun"] + 1.0, 0.03, 1.2), one("si", "sizzle", T["s1"], 0.04, 1.5), one("pp", "pop", T["hummer"], 0.05, 0.5), one("hi", "hit", T["brennt"], 0.04, 0.6),
  one("tk", "think", T["haut"], 0.04, 1.2), one("la2", "laser", T["uv"], 0.03, 1.0), one("zp", "zip", T["dna"], 0.04, 0.6), one("cr", "crack", T["knicke"], 0.04, 0.8), one("ri", "riser", T["gesund"], 0.04, 1.2),
  one("po", "poof", T["zerstoeren"], 0.04, 1.0), one("dg", "ding", T["krebs"] + 0.3, 0.04, 0.8), one("sw", "swell", T["weit"] - 0.3, 0.03, 1.2), one("cl", "clock", T["stunden"], 0.04, 1.2), one("gr", "groan", T["s10"] + 0.3, 0.04, 1.2),
  one("al", "alarm", T["notfall"], 0.03, 1.0), one("sp", "sparkle", T["melanin"], 0.04, 1.2), one("bz", "buzzer", T["schaden"], 0.04, 0.6), one("bo", "bonk", T["faktor"], 0.05, 0.6), one("ti", "tick", T["jahre"], 0.04, 1.5),
  one("dg2", "ding", T["mittags"], 0.04, 0.8), one("gu", "gull", T["s18"], 0.03, 1.5), one("tr", "trombone", T["frau18"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.04, 0.6) for k, c in enumerate(CUTS)]]
