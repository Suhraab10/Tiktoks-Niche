SFX = loop("rt", "roomtone", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("kk", "kick", 0.6, 0.05, 0.6), one("pu", "punch", 0.72, 0.05, 0.6), one("gr0", "groan", 0.9, 0.04, 1.2), one("sc", "scream", T["schreit"], 0.025, 1.2), one("la", "laugh", T["lacht"], 0.04, 1.2),
  one("th", "think", T["geburt3"], 0.04, 1.2), one("gr", "groan", T["s3"] + 0.3, 0.04, 1.2), one("sp", "spark", T["nerven"], 0.04, 0.8), one("sl", "slide", T["unten"], 0.04, 0.8), one("gg", "gag", T["uebel"], 0.04, 0.8),
  one("ri", "riser", T["gewinnt6"], 0.04, 1.2), one("ti", "tick", T["s8"], 0.04, 2.0), one("hb", "heartbeat", T["s9"], 0.03, 2.0), one("cl", "clock", T["stunden"], 0.04, 1.5), one("bz2", "beep", T["acht"], 0.04, 0.8),
  one("dg", "ding", T["staerksten"], 0.04, 0.8), one("sp2", "sparkle", T["betaeubung"] - 1.5, 0.04, 1.2), one("th2", "thunder", T["blitz"], 0.03, 1.0),
  one("ap", "applause", T["gewinnt17"], 0.03, 2.0), one("tr", "trombone", T["verloren"], 0.04, 1.5), one("kk2", "kick", T["verloren"] + 0.25, 0.05, 0.6), one("pu2", "punch", T["verloren"] + 0.35, 0.05, 0.6),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.04, 0.6) for k, c in enumerate(CUTS)]]
