SFX = loop("rt", "roomtone", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("cl", "clipper", 0.3, 0.04, 2.0), one("pp", "pop", T["drei"], 0.05, 0.5), one("sp", "sparkle", T["dicker"], 0.04, 1.0), one("th", "think", T["mythos"], 0.04, 1.2), one("bz", "buzzer", T["nein"], 0.04, 0.6),
  one("pa", "paper", T["s4"], 0.04, 0.8), one("cl2", "click", T["gemessen"], 0.05, 0.4), one("dg", "ding", T["gleich"], 0.04, 0.8), one("ri", "riser", T["dicker6"], 0.04, 1.2), one("pp2", "pop", T["wurzel"], 0.05, 0.5),
  one("sw", "swoosh", T["klinge"], 0.05, 0.6), one("dg2", "ding", T["bleibt"], 0.04, 0.8), one("th2", "think", T["form"], 0.04, 1.0), one("pp3", "pop", T["nadel"], 0.05, 0.5), one("sw2", "swoosh", T["mitten"], 0.05, 0.6),
  one("sc", "scratch", T["kratzig"], 0.04, 1.0), one("hu", "huh", T["dunkler13"], 0.04, 1.0), one("sp2", "sparkle", T["sonne"], 0.04, 1.0), one("dr", "drip", T["sonne"] + 0.4, 0.04, 0.8), one("bz2", "buzzer", T["nie"], 0.04, 0.6),
  one("pp4", "pop", T["gerade"], 0.05, 0.5), one("dg3", "ding", T["gar"], 0.04, 0.8), one("tr", "trombone", T["drei18"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
