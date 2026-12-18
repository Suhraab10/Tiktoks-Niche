SFX = loop("rt", "night", 0, T["ende"], 0.03, "0.1", "0.5") + loop("md", "musicdark", 0, T["ende"], 0.02, "0.5", "1.0") + [
  one("kn", "knock", T["klopft"], 0.06, 1.0), one("cr", "creak", T["klopft"] + 0.6, 0.05, 1.2), one("sh", "shiver", T["schnabel"], 0.04, 1.2), one("dg", "ding", T["hut"], 0.03, 0.6), one("dg2", "ding", T["stock"], 0.03, 0.6),
  one("tk", "think", T["maske"], 0.04, 1.2), one("cg", "breath", T["pest3"], 0.04, 1.5), one("bl", "bell", T["drittel"], 0.03, 2.0), one("wh", "whispers", T["niemand"], 0.03, 1.5), one("ri", "riser", T["schnabel6"], 0.04, 1.2),
  one("gg", "gag", T["luft"], 0.04, 0.8), one("pp", "pop", T["lavendel"], 0.05, 0.5), one("pp2", "pop", T["rosen"], 0.05, 0.5), one("wi", "wind", T["gefiltert"], 0.03, 1.5), one("dr", "drip", T["wachs"], 0.04, 1.0),
  one("ta", "tap", T["anfassen"] - 0.6, 0.05, 0.6), one("bz", "buzzer", T["luft12"], 0.04, 0.6), one("sq", "spider", T["floehe"], 0.03, 1.2), one("hi", "hit", T["gebissen"], 0.04, 0.6), one("bo", "bonk", T["gestunken"], 0.05, 0.6),
  one("sp", "sparkle", T["floehe15"], 0.04, 1.0), one("ti", "tick", T["dreihundert"], 0.04, 1.5), one("ch", "chime", T["antibiotika"], 0.04, 1.0), one("bo2", "boo", T["halloween"], 0.03, 1.2), one("sp2", "sparkle", T["lavendel18"], 0.04, 1.0),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
