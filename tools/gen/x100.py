SFX = loop("rt", "roomtone", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("pp", "pop", T["eier"], 0.05, 0.5), one("ch", "crunch", T["s1"] + 0.3, 0.05, 0.6), one("ch2", "crunch", T["s1"] + 0.9, 0.05, 0.6), one("la", "laugh", T["traenen"] + 0.2, 0.03, 1.2), one("tk", "think", T["s2"] + 0.2, 0.04, 1.2),
  one("gr", "growl", T["wehrt"], 0.04, 0.8), one("ck", "click", T["stoffe"], 0.04, 0.5), one("sl", "slide", T["messer5"], 0.04, 0.8), one("fz", "fizz", T["treffen"], 0.04, 1.0), one("ri", "riser", T["gleich"], 0.04, 1.2),
  one("st", "steam", T["gas7"], 0.04, 1.2), one("wh", "whoosh2", T["steigt"], 0.04, 0.8), one("zp", "spark", T["nerven9"], 0.04, 0.6), one("al", "alert", T["alarm"], 0.04, 0.8), one("wa", "water", T["traenen11"], 0.04, 1.5),
  one("cr", "crunch", T["beisst"], 0.05, 0.6), one("fz2", "fizz", T["beisst"] + 0.2, 0.04, 1.0), one("bz", "buzzer", T["stumpfes"], 0.04, 0.6), one("sp", "sparkle", T["scharfes"], 0.04, 1.0), one("dr", "door", T["kuehlschrank"] - 0.3, 0.04, 1.0),
  one("sh", "shiver", T["kaltes"], 0.04, 1.0), one("dg", "ding", T["schwimmbrille"], 0.04, 0.6), one("la2", "laugh", T["gelacht"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
