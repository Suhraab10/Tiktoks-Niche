SFX = loop("rt", "night", 0, T["ende"], 0.03, "0.1", "0.5") + loop("md", "musicdark", 0, T["ende"], 0.02, "0.5", "1.0") + [
  one("bl", "bell", 0.05, 0.03, 2.0), one("sq", "spider", T["ratten1"], 0.03, 1.2), one("wh", "whispers", T["kreuze"], 0.03, 1.5), one("st", "steps", T["gestalt"], 0.05, 2.0),
  one("ri", "riser", T["vogelmaske"], 0.04, 1.0), one("rs", "recordscratch", T["s3"], 0.06, 0.8), one("tk", "think", T["masken"], 0.04, 1.2), one("bz", "buzzer", T["bakterien"], 0.04, 0.6),
  one("gg", "gag", T["luft6"], 0.04, 0.8), one("sh", "shiver", T["gleich7"], 0.04, 1.2), one("pp", "pop", T["lavendel"], 0.05, 0.5), one("pp2", "pop", T["kampfer"], 0.05, 0.5),
  one("wi", "wind", T["filtern"], 0.03, 1.5), one("dg", "ding", T["glas"], 0.03, 0.6), one("dr", "drip", T["wachs"], 0.04, 1.0), one("ta", "tap", T["abstand"] - 0.6, 0.05, 0.6),
  one("bz2", "buzzer", T["luft13"], 0.04, 0.6), one("sq2", "spider", T["floehe"], 0.03, 1.2), one("hi", "hit", T["gebissen"], 0.04, 0.6), one("sp", "sparkle", T["wachsmantel"], 0.04, 1.0),
  one("cg", "breath", T["krank16"], 0.04, 1.5), one("kn", "knock", T["klopften"], 0.06, 1.0), one("cr", "creak", T["klopften"] + 0.6, 0.05, 1.2), one("bo", "bonk", T["karotte"], 0.05, 0.6),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
