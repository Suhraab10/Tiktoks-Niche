SFX = loop("rt", "birds", 0, T["ende"], 0.025, "0.1", "0.5") + loop("kd", "kids", 0, T["ende"], 0.012, "0.1", "0.5") + [
  one("pp", "pop", T["eier"], 0.05, 0.5), one("cr", "crunch", T["biss1"], 0.06, 0.6), one("st", "stamp", T["weg"], 0.05, 0.5), one("ti", "tick", T["s2"] + 0.1, 0.04, 1.5), one("sh", "shiver", T["stirn2"], 0.05, 1.2),
  one("gs", "gasp", T["gehirn"], 0.04, 0.8), one("tk", "think", T["s3"] + 0.2, 0.04, 1.2), one("bz", "buzzer", T["friert"], 0.04, 0.6), one("bz2", "buzzer", T["sensoren"], 0.04, 0.6), one("ri", "riser", T["gleich"], 0.04, 1.2),
  one("sh2", "shiver", T["gaumen"], 0.04, 1.0), one("hb", "heartbeat", T["blutgefaesse"], 0.04, 1.5), one("im", "implode", T["zusammen"], 0.04, 0.8), one("bo", "boom", T["weit"], 0.04, 0.8), one("zp", "spark", T["weh"], 0.04, 0.6),
  one("sk", "sparkle", T["ganzen"], 0.04, 1.0), one("hu", "huh", T["mund"], 0.04, 0.8), one("dg", "ding", T["fachbegriff"], 0.04, 0.6), one("ck", "clock", T["halben"] - 0.8, 0.04, 1.0), one("ch", "chime", T["warm"], 0.04, 1.0),
  one("sl", "slowmo", T["langsamer"], 0.04, 1.0), one("sw", "swell", T["angeleckt"], 0.03, 1.2),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
