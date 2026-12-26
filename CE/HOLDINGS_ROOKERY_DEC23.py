# Syndicate Hub and Outlaw Rookery, draft (Dec 23 2026, designer's version): the replacement line with Bandits off.
#   Inn > Secret Cellar > Smuggler's Nook > Syndicate Hub > Outlaw Rookery
# Not in the game or in RENOWN_SHORT_PATHS. Texts use the data's own words (Envoy = Edict).
# Holding editor: Import this file and press Merge to add both to an open draft.
NODES = {
    "Syndicate Hub": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "The Repair Timer of Holdings you Raze is 2",
        "efficient": ["Smuggler's Nook"],
        "monument": False},
    "Outlaw Rookery": {
        "group": "g_secrecy",
        "unlock": "Sovereign Cunning",
        "innate": "In Winter: you may perform Endorsed Raze; Whenever a Cunning Envoy of yours passes, it's Endorsed instead",
        "efficient": ["Syndicate Hub"],
        "monument": True},
}
