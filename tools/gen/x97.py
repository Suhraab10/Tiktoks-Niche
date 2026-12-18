SFX = loop("rt", "splashing", 0, T["ende"], 0.025, "0.1", "0.5") + loop("kd", "kids", 0, T["ende"], 0.015, "0.1", "0.5") + [
  one("cr", "crunch", T["pommes"], 0.05, 0.6), one("sw", "swoosh", T["springen"], 0.04, 0.6), one("gs", "gasp", T["s1"] + 0.1, 0.04, 0.8), one("al", "alert", T["hurensohn"], 0.04, 0.8), one("ck", "clock", T["stunde"], 0.04, 1.0),
  one("tk", "think", T["mythos2"], 0.04, 1.2), one("sp", "splash", T["s3"] + 0.85, 0.06, 1.0), one("st", "stamp", T["nein"], 0.05, 0.5), one("hb", "heartbeat", T["blut4"], 0.04, 1.5), one("zp", "spark", T["krampf"], 0.04, 0.6),
  one("pa", "paper", T["gleich6"], 0.04, 0.8), one("ch", "chime", T["beides"], 0.04, 1.0), one("bz", "buzzer", T["keinen"], 0.04, 0.6), one("gr", "groan", T["seiten"], 0.04, 1.0), one("bl", "blob", T["wal"], 0.05, 0.8),
  one("pa2", "paper", T["pfadfinder"], 0.04, 0.8), one("zp2", "spark", T["kraempfe"], 0.04, 0.6), one("ti", "tick", T["hundert"], 0.04, 1.5), one("al2", "alert", T["alkohol"], 0.04, 0.8), one("cl", "clink", T["badeunfaellen"], 0.04, 0.6),
  one("sl", "slide", T["chillen"], 0.04, 0.8), one("cr2", "crunch", T["snacks"], 0.05, 0.6), one("tr", "trombone", T["sorry"], 0.04, 1.5), one("st2", "stamp", T["recht"], 0.05, 0.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
