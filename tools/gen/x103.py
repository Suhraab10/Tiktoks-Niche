SFX = loop("rt", "birds", 0, T["ende"], 0.025, "0.1", "0.5") + [
  one("pp", "pop", T["autobahn0"], 0.05, 0.5), one("hu", "huh", T["s1"] + 0.3, 0.04, 0.8), one("tk", "think", T["mythos2"], 0.04, 1.2), one("st", "stamp", T["nein"], 0.05, 0.5), one("cr", "swoosh", T["s4"] + 0.3, 0.04, 0.8),
  one("bz", "buzzer", T["kreuzungen"], 0.04, 0.6), one("dg", "ding", T["italien"], 0.04, 0.6), one("gs", "gasp", T["peinlichste"], 0.04, 0.8), one("pa", "paper", T["ingenieure"], 0.04, 0.8), one("st2", "stamp", T["dagegen"], 0.05, 0.5),
  one("co", "coins", T["reiche"], 0.04, 0.8), one("ap", "applause", T["adenauer"], 0.03, 1.5), one("sc", "click", T["bonn"], 0.05, 0.5), one("ti", "tick", T["jahr"], 0.04, 1.2), one("st3", "stamp", T["landstrasse"], 0.05, 0.5),
  one("la", "laugh", T["ihre"], 0.03, 1.0), one("sw", "swoosh", T["plaene"], 0.04, 0.6), one("st4", "stamp", T["idee"], 0.05, 0.5), one("bz2", "buzzer", T["uebertrieben"], 0.04, 0.6), one("st5", "stamp", T["geklaut"], 0.05, 0.5),
  one("ri", "riser", T["s17"], 0.04, 1.0), one("tr", "trombone", T["fuehrerschein"], 0.05, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
