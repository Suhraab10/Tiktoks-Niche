SFX = loop("rt", "ocean", 0, T["ende"], 0.03, "0.1", "0.5") + loop("md", "musicdark", 0, T["ende"], 0.015, "0.5", "1.0") + [
  one("bo", "boom", 0.3, 0.05, 1.0), one("ck", "clock", T["minuten0"], 0.04, 1.0), one("bl", "bell", T["august"], 0.03, 2.0), one("tk", "think", T["s2"] + 0.3, 0.04, 1.2), one("bl2", "bell", T["sultan3"], 0.03, 2.0),
  one("ap", "applause", T["sultan4"], 0.03, 1.5), one("gr", "growl", T["problem"], 0.03, 0.8), one("ri", "riser", T["gleich"], 0.04, 1.2), one("pa", "paper", T["ultimatum"], 0.04, 0.8), one("ti", "tick", T["verschwindest"], 0.04, 1.5),
  one("bz", "buzzer", T["nein"], 0.04, 0.6), one("ru", "rumble", T["fuenf"], 0.04, 1.5), one("bo2", "boom", T["schiessen"], 0.06, 1.0), one("bo3", "boom", T["schiessen"] + 0.6, 0.05, 1.0), one("fi", "fire", T["s11"], 0.03, 2.0),
  one("cr", "crumble", T["stuerzt"], 0.05, 1.0), one("bo4", "boom", T["jacht"], 0.05, 1.0), one("uw", "underwater", T["versenkt"], 0.04, 1.2), one("ck2", "clock", T["vorbei"] - 0.5, 0.04, 1.0), one("sw", "swoosh", T["fahne"], 0.04, 0.6),
  one("st", "steps", T["hintertuer"], 0.05, 1.5), one("co", "coins", T["bezahlen"], 0.04, 0.8), one("wi", "win", T["kuerzester"], 0.04, 1.2), one("tr", "trombone", T["schuhe"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
