SFX = loop("rt", "ocean", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("sp", "splash", 0.2, 0.05, 1.0), one("sp2", "splash", T["welle"] - 0.2, 0.05, 1.0), one("gg", "gag", T["baeh"], 0.04, 0.8), one("la", "laugh", T["s1"] + 0.2, 0.03, 1.2), one("tk", "think", T["fluesse"], 0.04, 1.2),
  one("ra", "rain", T["regen"] - 0.3, 0.03, 4.0), one("fz", "fizz", T["sauer"], 0.04, 1.0), one("cr", "crumble", T["steine"], 0.04, 1.0), one("sk", "sparkle", T["salz5"], 0.04, 1.0), one("ri", "riser", T["fluss6"], 0.04, 1.2),
  one("wa", "water", T["s7"], 0.03, 3.0), one("cl", "clock", T["millionen"], 0.04, 1.5), one("pp", "pop", T["wenig"], 0.05, 0.5), one("st", "steam", T["verdunsten"], 0.04, 1.5), one("dg", "ding", T["salz10"], 0.04, 0.8),
  one("ra2", "rain", T["s11"], 0.03, 3.0), one("sw", "swoosh", T["kreislauf"], 0.04, 0.8), one("ti", "tick", T["s12"], 0.04, 2.0), one("rb", "rumble", T["vulkane"], 0.04, 2.0), one("bp", "beep", T["gramm"], 0.04, 0.6),
  one("sw2", "swell", T["kontinente"], 0.03, 1.5), one("sp3", "splashing", T["toten"], 0.03, 2.0), one("al", "alert", T["gefaehrlich"], 0.04, 0.8), one("uw", "underwater", T["s18"], 0.03, 3.0), one("tr", "trombone", T["pinkeln"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
